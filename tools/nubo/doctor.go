package main

import (
	"encoding/json"
	"errors"
	"flag"
	"fmt"
	"net/http"
	"os"
	"os/exec"
	"path/filepath"
	"strings"
	"time"
)

type doctorCheck struct {
	Name   string `json:"name"`
	Status string `json:"status"` // ok | warn | fail
	Detail string `json:"detail"`
}

type doctorReport struct {
	Root   string        `json:"root"`
	OK     bool          `json:"ok"`
	Checks []doctorCheck `json:"checks"`
}

// goapiReadyURL은 웹이 실제로 쓰는 GOAPI 주소를 .env에서 읽어 같은 곳을 점검한다.
func goapiReadyURL(root string) string {
	base := "http://127.0.0.1:3006/" + goapiBase
	if content, err := os.ReadFile(filepath.Join(root, ".env")); err == nil {
		for _, line := range strings.Split(string(content), "\n") {
			if value, found := strings.CutPrefix(strings.TrimSpace(line), "NUXT_API_BASE_INTERNAL="); found {
				if value = strings.Trim(strings.TrimSpace(value), "\"'"); value != "" {
					base = value
				}
			}
		}
	}
	return strings.TrimRight(base, "/") + "/ready"
}

func runDoctorChecks(root string, checkLive bool) doctorReport {
	checks := make([]doctorCheck, 0, 6)
	allOK := true

	// 1. Node.js runtime
	if nodeOut, err := exec.Command("node", "-v").Output(); err == nil {
		checks = append(checks, doctorCheck{
			Name:   "Node.js",
			Status: "ok",
			Detail: strings.TrimSpace(string(nodeOut)),
		})
	} else {
		allOK = false
		checks = append(checks, doctorCheck{
			Name:   "Node.js",
			Status: "fail",
			Detail: "node 실행 파일을 찾을 수 없습니다 (Node 20+ 권장)",
		})
	}

	// 2. GOAPI binary & runtime receipt
	goapiBin := filepath.Join(root, "bin", "goapi")
	if info, err := os.Stat(goapiBin); err == nil && !info.IsDir() {
		detail := "bin/goapi 준비됨"
		if receipt, err := readRuntimeReceipt(filepath.Join(root, ".nubo", "runtime.json")); err == nil && receipt.Version != "" {
			detail = fmt.Sprintf("bin/goapi 준비됨 (runtime %s)", receipt.Version)
		}
		checks = append(checks, doctorCheck{Name: "GOAPI Runtime", Status: "ok", Detail: detail})
	} else {
		checks = append(checks, doctorCheck{
			Name:   "GOAPI Runtime",
			Status: "warn",
			Detail: "bin/goapi가 없습니다 — ./bin/nubo download 로 내려받으세요",
		})
	}

	// 3. .env presence & permission check
	envPath := filepath.Join(root, ".env")
	if info, err := os.Stat(envPath); err == nil {
		perm := info.Mode().Perm()
		if perm&0077 != 0 {
			checks = append(checks, doctorCheck{
				Name:   ".env 설정 권한",
				Status: "warn",
				Detail: fmt.Sprintf("권한 %04o (chmod 600 .env 권장)", perm),
			})
		} else {
			checks = append(checks, doctorCheck{
				Name:   ".env 설정 권한",
				Status: "ok",
				Detail: fmt.Sprintf("안전함 (%04o)", perm),
			})
		}
	} else {
		checks = append(checks, doctorCheck{
			Name:   ".env 설정",
			Status: "warn",
			Detail: ".env가 없습니다 — ./bin/nubo setup 으로 초기 설정을 만드세요",
		})
	}

	// 4. Production Nitro build
	nitroEntry := filepath.Join(root, ".output", "server", "index.mjs")
	if _, err := os.Stat(nitroEntry); err == nil {
		checks = append(checks, doctorCheck{Name: "Web 프로덕션 빌드", Status: "ok", Detail: ".output/server/index.mjs 존재"})
	} else {
		checks = append(checks, doctorCheck{
			Name:   "Web 프로덕션 빌드",
			Status: "warn",
			Detail: "아직 빌드되지 않았습니다 (npm run build)",
		})
	}

	// 5. Optional live endpoint checks
	if checkLive {
		client := &http.Client{Timeout: 2 * time.Second}
		for _, target := range []struct{ name, url string }{
			{"GOAPI /ready", goapiReadyURL(root)},
			{"Web /health", "http://127.0.0.1:3000/health"},
		} {
			resp, err := client.Get(target.url)
			if err != nil {
				checks = append(checks, doctorCheck{Name: target.name, Status: "warn", Detail: "응답 없음 (미실행 또는 다른 포트)"})
				continue
			}
			resp.Body.Close()
			if resp.StatusCode >= 200 && resp.StatusCode < 300 {
				checks = append(checks, doctorCheck{Name: target.name, Status: "ok", Detail: fmt.Sprintf("HTTP %d", resp.StatusCode)})
			} else {
				checks = append(checks, doctorCheck{Name: target.name, Status: "fail", Detail: fmt.Sprintf("HTTP %d", resp.StatusCode)})
				allOK = false
			}
		}
	}

	return doctorReport{Root: root, OK: allOK, Checks: checks}
}

func (c *cli) runDoctor(args []string) int {
	flags := flag.NewFlagSet("doctor", flag.ContinueOnError)
	flags.SetOutput(c.errOut)
	var rootArg string
	var live bool
	var asJSON bool
	flags.StringVar(&rootArg, "root", "", "NUBO 프로젝트 루트")
	flags.BoolVar(&live, "live", false, "로컬 GOAPI/Web 프로세스 헬스체크 포함")
	flags.BoolVar(&asJSON, "json", false, "결과를 JSON으로 출력")
	if err := flags.Parse(args); err != nil {
		if errors.Is(err, flag.ErrHelp) {
			return 0
		}
		return 2
	}

	root, err := c.projectRoot(rootArg)
	if err != nil {
		return c.fail(err)
	}
	report := runDoctorChecks(root, live)
	if asJSON {
		payload, _ := json.MarshalIndent(report, "", "  ")
		fmt.Fprintln(c.out, string(payload))
		if !report.OK {
			return 1
		}
		return 0
	}

	p := newPalette(c.colorEnabled() && c.interactive())
	fmt.Fprintln(c.out, render(p.accent, "● NUBO Doctor")+"  "+render(p.muted, report.Root))
	fmt.Fprintln(c.out)
	for _, chk := range report.Checks {
		mark := render(p.success, "✓")
		if chk.Status == "warn" {
			mark = render(p.key, "!")
		} else if chk.Status == "fail" {
			mark = render(p.error, "✗")
		}
		fmt.Fprintf(c.out, "  %s %-18s %s\n", mark, chk.Name, render(p.muted, chk.Detail))
	}
	if !report.OK {
		return 1
	}
	return 0
}

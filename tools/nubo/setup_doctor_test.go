package main

import (
	"bytes"
	"encoding/json"
	"os"
	"path/filepath"
	"strings"
	"testing"
)

func TestLogoAnimAssemblesCleanly(t *testing.T) {
	p := newPalette(false)
	early := renderLogoFrame(2, p)
	final := renderLogoFrame(logoAnimTotalFrames, p)
	if len(strings.Split(final, "\n")) != len(nuboLogoMatrix) {
		t.Fatalf("expected %d rows in logo", len(nuboLogoMatrix))
	}
	if strings.Count(final, "█") <= strings.Count(early, "█") {
		t.Fatalf("expected final frame to have more settled blocks than early frame")
	}
	if strings.Contains(final, "░") || strings.Contains(final, "▒") {
		t.Fatalf("final frame should not contain falling blocks:\n%s", final)
	}
}

func TestSetupNonInteractiveCreatesSecureEnvFilesAndPreventsSilentOverwrite(t *testing.T) {
	root := makeProjectRoot(t, testSources("2.0.0"))
	var out, errBuf bytes.Buffer
	app := newCLI(strings.NewReader(""), &out, &errBuf)

	code := app.run([]string{
		"setup",
		"--root", root,
		"--non-interactive",
		"--json",
		"--title", "My Photo Club",
		"--domain", "https://photos.example.com",
		"--lang", "ko",
		"--admin-email", "admin@example.com",
		"--admin-password", "super-secure-pw",
		"--db-name", "nubo_prod",
		"--db-user", "nubo_user",
		"--db-pass", "db-secret",
		"--ai-mode", "compatible",
		"--ai-base-url", "https://llm.corp.internal/v1",
		"--ai-model", "qwen-2.5",
	})
	if code != 0 {
		t.Fatalf("setup failed: code=%d stderr=%s", code, errBuf.String())
	}

	var res setupResult
	if err := json.Unmarshal(out.Bytes(), &res); err != nil {
		t.Fatalf("invalid json: %v\n%s", err, out.String())
	}
	if res.Status != "configured" || len(res.WrittenFiles) != 2 {
		t.Fatalf("unexpected setup result: %+v", res)
	}

	webInfo, err := os.Stat(filepath.Join(root, ".env"))
	if err != nil {
		t.Fatal(err)
	}
	if perm := webInfo.Mode().Perm(); perm != 0600 {
		t.Fatalf(".env permissions = %04o, want 0600", perm)
	}

	goapiBytes, err := os.ReadFile(filepath.Join(root, ".env.goapi"))
	if err != nil {
		t.Fatal(err)
	}
	goapiEnv := string(goapiBytes)
	for _, want := range []string{
		"OPENAI_BASE_URL=https://llm.corp.internal/v1",
		"AI_WRITING_ENABLED=true",
		"AI_WRITING_MODEL=qwen-2.5",
		"AI_MONTHLY_BUDGET_USD=0",
		"ADMIN_ID=admin@example.com",
	} {
		if !strings.Contains(goapiEnv, want) {
			t.Fatalf(".env.goapi missing %q", want)
		}
	}

	// 웹이 접속하는 주소와 GOAPI가 실제로 여는 주소가 같아야 한다.
	webBytes, err := os.ReadFile(filepath.Join(root, ".env"))
	if err != nil {
		t.Fatal(err)
	}
	web, goapi := parseEnv(string(webBytes)), parseEnv(goapiEnv)
	served := "http://" + goapi["GOAPI_HOST"] + ":" + goapi["GOAPI_PORT"] + "/" + goapi["GOAPI_BASE"]
	if goapi["GOAPI_BASE"] == "" || web["NUXT_API_BASE_INTERNAL"] != served || web["NUXT_PUBLIC_GOAPI_BASE"] != goapi["GOAPI_BASE"] {
		t.Fatalf("web calls %q but GOAPI serves %q", web["NUXT_API_BASE_INTERNAL"], served)
	}
	if got := goapiReadyURL(root); got != served+"/ready" {
		t.Fatalf("doctor checks %q, want %q", got, served+"/ready")
	}
	if web["NUBO_TRUSTED_PROXY_CIDRS"] == "" || web["NUBO_TRUSTED_PROXY_CIDRS"] != goapi["NUBO_TRUSTED_PROXY_CIDRS"] {
		t.Fatal("trusted proxy settings must match in both files")
	}

	// Second run without --force must fail to protect existing secrets
	out.Reset()
	errBuf.Reset()
	code = app.run([]string{
		"setup",
		"--root", root,
		"--non-interactive",
		"--admin-email", "admin@example.com",
		"--admin-password", "super-secure-pw",
	})
	if code == 0 {
		t.Fatal("expected non-zero exit when overwriting without --force")
	}
}

func parseEnv(content string) map[string]string {
	values := map[string]string{}
	for _, line := range strings.Split(content, "\n") {
		if key, value, found := strings.Cut(line, "="); found && !strings.HasPrefix(line, "#") {
			values[key] = value
		}
	}
	return values
}

func TestEnvValuesKeepSpecialCharacters(t *testing.T) {
	for input, want := range map[string]string{
		"plain-Pass!1": "plain-Pass!1",
		"abc #1234":    "'abc #1234'",
		"pa$5word":     "'pa$5word'",
		"it's$5":       `"it's\$5"`,
	} {
		if got := goapiEnvValue(input); got != want {
			t.Errorf("goapiEnvValue(%q) = %s, want %s", input, got, want)
		}
	}
	if got := webEnvValue("Bob's #1"); got != `"Bob's #1"` {
		t.Errorf("webEnvValue = %s", got)
	}
	for _, value := range []string{"line\nbreak", `ends\`, `it's "x"`} {
		if validateEnvValue("값", value) == nil {
			t.Errorf("validateEnvValue(%q) must fail", value)
		}
	}
}

func TestDoctorChecksTheConfiguredGoapiAddress(t *testing.T) {
	root := t.TempDir()
	if got := goapiReadyURL(root); got != "http://127.0.0.1:3006/goapi/ready" {
		t.Fatalf("default = %q", got)
	}
	if err := os.WriteFile(filepath.Join(root, ".env"), []byte("NUXT_API_BASE_INTERNAL=http://127.0.0.1:3003/nuboapi\n"), 0600); err != nil {
		t.Fatal(err)
	}
	if got := goapiReadyURL(root); got != "http://127.0.0.1:3003/nuboapi/ready" {
		t.Fatalf("configured = %q", got)
	}
}

func TestDoctorJSONReportsEnvironmentStatus(t *testing.T) {
	root := makeProjectRoot(t, testSources("2.0.0"))
	if err := os.WriteFile(filepath.Join(root, ".env"), []byte("NUXT_PUBLIC_TITLE=NUBO\n"), 0600); err != nil {
		t.Fatal(err)
	}
	var out, errBuf bytes.Buffer
	app := newCLI(strings.NewReader(""), &out, &errBuf)
	code := app.run([]string{"doctor", "--root", root, "--json"})
	if code != 0 {
		t.Fatalf("doctor failed: code=%d stderr=%s", code, errBuf.String())
	}
	var report doctorReport
	if err := json.Unmarshal(out.Bytes(), &report); err != nil {
		t.Fatalf("invalid doctor JSON: %v\n%s", err, out.String())
	}
	if !report.OK || len(report.Checks) < 4 {
		t.Fatalf("unexpected doctor report: %+v", report)
	}
}

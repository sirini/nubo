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

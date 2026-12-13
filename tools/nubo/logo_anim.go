package main

import (
	"strings"
	"time"

	tea "charm.land/bubbletea/v2"
	"charm.land/lipgloss/v2"
)

// Pi TUI 감성에서 착안한 테트리스 스타일 블록 매트릭스 (N U B O, 5행 x 29열)
var nuboLogoMatrix = []string{
	"##..##..##..##..#####...#####.",
	"###.##..##..##..##..##.##...##",
	"######..##..##..#####..##...##",
	"##.###..##..##..##..##.##...##",
	"##..##...####...#####...#####.",
}

const (
	logoAnimTotalFrames = 14
	logoAnimFrameDelay  = 42 * time.Millisecond
)

type logoTickMsg struct{}

func scheduleLogoTick() tea.Cmd {
	return tea.Tick(logoAnimFrameDelay, func(time.Time) tea.Msg {
		return logoTickMsg{}
	})
}

// renderLogoFrame는 테트리스 블록이 위에서 내려와 NUBO 로고로 조립되는 프레임을 그린다.
// frame >= logoAnimTotalFrames 이면 완전히 조립된 로고를 출력한다.
func renderLogoFrame(frame int, p palette) string {
	rows := len(nuboLogoMatrix)
	if frame < 0 {
		frame = 0
	}
	if frame > logoAnimTotalFrames {
		frame = logoAnimTotalFrames
	}

	// 글자별(N, U, B, O)로 약간의 시차를 두고 아래행부터 차례로 안착
	cols := len(nuboLogoMatrix[0])
	canvas := make([][]rune, rows)
	for r := 0; r < rows; r++ {
		canvas[r] = make([]rune, cols)
		for c := 0; c < cols; c++ {
			canvas[r][c] = ' '
		}
	}

	for r := rows - 1; r >= 0; r-- {
		for c := 0; c < cols; c++ {
			if nuboLogoMatrix[r][c] != '#' {
				continue
			}
			// 글자 그룹(0..3) + 행 우선순위(바닥부터)로 낙하 완료 프레임 계산
			letterGroup := c / 8
			targetFrame := (rows - 1 - r) + letterGroup*2 + 2
			if frame >= targetFrame {
				canvas[r][c] = '█'
				continue
			}
			// 낙하 중인 테트리스 블록 위치 표시
			stepsLeft := targetFrame - frame
			fallingRow := r - stepsLeft
			if fallingRow >= 0 && fallingRow < rows && canvas[fallingRow][c] == ' ' {
				canvas[fallingRow][c] = '▒'
			}
		}
	}

	var out strings.Builder
	for r := 0; r < rows; r++ {
		for c := 0; c < cols; c++ {
			ch := canvas[r][c]
			switch ch {
			case '█':
				out.WriteString(renderLogoBlock(p, c, true))
			case '▒':
				out.WriteString(renderLogoBlock(p, c, false))
			default:
				out.WriteRune(' ')
			}
		}
		if r < rows-1 {
			out.WriteRune('\n')
		}
	}
	return out.String()
}

func renderLogoBlock(p palette, col int, settled bool) string {
	if !p.color {
		if settled {
			return "█"
		}
		return "░"
	}
	if !settled {
		return p.muted.Render("▒")
	}
	// N, U, B, O 글자에 따뜻한 톤 그라데이션 적용
	letterGroup := col / 8
	switch letterGroup {
	case 0:
		return p.accent.Render("█")
	case 1:
		return p.key.Render("█")
	case 2:
		return p.accent.Render("█")
	default:
		return lipgloss.NewStyle().Bold(true).Foreground(p.accent.GetForeground()).Render("█")
	}
}

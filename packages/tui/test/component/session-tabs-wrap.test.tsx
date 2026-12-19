/** @jsxImportSource @opentui/solid */
import { testRender } from "@opentui/solid"
import { expect, test } from "bun:test"
import { createSignal } from "solid-js"
import { ConfigProvider } from "../../src/config"
import { EMPTY_SESSION_TAB_STATUS, SessionTabs, type SessionTabsController } from "../../src/component/session-tabs"
import { ThemeProvider } from "../../src/context/theme"
import { emptyThemeSource } from "../fixture/fixture"
import { TestTuiContexts } from "../fixture/tui-environment"
import { createTuiResolvedConfig } from "../fixture/tui-runtime"

test("wraps horizontal tabs into two rows when they do not fit in one row", async () => {
  const [active, setActive] = createSignal("alpha")
  const controller = {
    tabs: () => [
      { sessionID: "alpha", title: "Alpha" },
      { sessionID: "bravo", title: "Bravo" },
      { sessionID: "charlie", title: "Charlie" },
      { sessionID: "delta", title: "Delta" },
      { sessionID: "echo", title: "Echo" },
      { sessionID: "foxtrot", title: "Foxtrot" },
      { sessionID: "golf", title: "Golf" },
    ],
    current: active,
    select: setActive,
    close() {},
    move() {},
    add() {},
    status: () => EMPTY_SESSION_TAB_STATUS,
  } satisfies SessionTabsController
  const app = await testRender(
    () => (
      <TestTuiContexts>
        <ConfigProvider config={createTuiResolvedConfig({ tabs: { mode: "on", rows: 2 } })}>
          <ThemeProvider mode="dark" source={emptyThemeSource}>
            <SessionTabs controller={controller} animations={false} />
          </ThemeProvider>
        </ConfigProvider>
      </TestTuiContexts>
    ),
    { width: 60, height: 4 },
  )

  try {
    app.renderer.start()
    await app.waitForFrame((frame) => frame.includes("Alpha") && frame.includes("Echo"))
    await app.renderOnce()
    const lines = app.captureCharFrame().split("\n")
    expect(lines[0]).toContain("Alpha")
    expect(lines[0]).toContain("Delta")
    expect(lines[0]).not.toContain("Echo")
    expect(lines[1]).toContain("Echo")
    expect(lines[1]).toContain("Golf")
  } finally {
    app.renderer.destroy()
  }
})

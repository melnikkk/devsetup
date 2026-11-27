-- Migrated from Herdr
rex.bind("`>down", "session.next")
rex.bind("]>down", "session.next")
rex.bind("`>up", "session.previous")
rex.bind("]>up", "session.previous")
rex.bind("`>right", "client.tab.next")
rex.bind("]>right", "client.tab.next")
rex.bind("`>left", "client.tab.previous")
rex.bind("]>left", "client.tab.previous")
rex.bind("`>shift+right", "pane.focus_next")
rex.bind("]>shift+right", "pane.focus_next")
rex.bind("`>shift+left", "pane.focus_previous")
rex.bind("]>shift+left", "pane.focus_previous")
rex.bind("`>t", "client.tab.new")
rex.bind("]>t", "client.tab.new")
rex.bind("`>w", "session.new")
rex.bind("]>w", "session.new")
rex.bind("`>g", "session.switch")
rex.bind("]>g", "session.switch")

-- Prefix keys still reach programs when pressed twice
rex.bind("`>`", "pane.send_key", { key = "`" })
rex.bind("]>]", "pane.send_key", { key = "]" })

-- cmd+k clears the terminal (my decision); session picker moves
rex.bind("cmd+k", "com.superlogical.terminal.clear")
rex.bind("shift+cmd+k", "session.switch")

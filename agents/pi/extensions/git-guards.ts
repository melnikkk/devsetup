import type { ExtensionAPI } from "@earendil-works/pi-coding-agent";

const slashBranch =
	/git\s+(checkout\s+-[bB]|switch\s+-[cC]|branch(\s+-[a-zA-Z]+)*|worktree\s+add[^|;&]*\s-[bB])\s+[^\s-]\S*\/|gh\s+pr\s+create[^|;&]*--head\s+\S*\//;

const gitCommit = /git\s+([^|;&]*\s)?commit/;
const aiAttribution =
	/co-authored-by|generated (with|by)|noreply@anthropic\.com|🤖|claude code|(written|created|authored) (with|by) (claude|ai|an? llm)/i;

export default function (pi: ExtensionAPI) {
	pi.on("tool_call", async (event) => {
		if (event.toolName !== "bash") return undefined;
		const command = event.input.command as string;

		if (slashBranch.test(command)) {
			return {
				block: true,
				reason: "Slash/folder-style branch names (e.g. feature/x) are not allowed. Use flat hyphenated names like feature-x.",
			};
		}

		if (gitCommit.test(command) && aiAttribution.test(command)) {
			return {
				block: true,
				reason: "Commit message mentions AI/model attribution. Remove Co-Authored-By / 'Generated with' lines and describe only the change.",
			};
		}

		return undefined;
	});
}

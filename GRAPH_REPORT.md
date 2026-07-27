# Graph Report - .  (2026-04-22)

## Corpus Check
- Corpus is ~6,734 words - fits in a single context window. You may not need a graph.

## Summary
- 98 nodes · 138 edges · 11 communities detected
- Extraction: 88% EXTRACTED · 12% INFERRED · 0% AMBIGUOUS · INFERRED: 17 edges (avg confidence: 0.79)
- Token cost: 0 input · 0 output

## Community Hubs (Navigation)
- [[_COMMUNITY_Obsidian CLI & AI Agents|Obsidian CLI & AI Agents]]
- [[_COMMUNITY_Recipe Entry UI|Recipe Entry UI]]
- [[_COMMUNITY_App Shell & Pages|App Shell & Pages]]
- [[_COMMUNITY_Cook Mode & Animations|Cook Mode & Animations]]
- [[_COMMUNITY_Data Binding Layer|Data Binding Layer]]
- [[_COMMUNITY_Form State Management|Form State Management]]
- [[_COMMUNITY_Recipe Metadata Fields|Recipe Metadata Fields]]
- [[_COMMUNITY_Grocery Actions|Grocery Actions]]
- [[_COMMUNITY_Settings Module|Settings Module]]
- [[_COMMUNITY_Recipe Rendering|Recipe Rendering]]
- [[_COMMUNITY_Custom Tag System|Custom Tag System]]

## God Nodes (most connected - your core abstractions)
1. `Obsidian CLI — Claude Code Skill` - 13 edges
2. `navigate()` - 8 edges
3. `Recipe Form` - 7 edges
4. `Tag System` - 7 edges
5. `openModal()` - 6 edges
6. `animateModalIn()` - 6 edges
7. `renderCookScreen()` - 5 edges
8. `Claude Code` - 5 edges
9. `Recipe Vault App` - 5 edges
10. `Sidebar Navigation` - 5 edges

## Surprising Connections (you probably didn't know these)
- `navigate()` --calls--> `bindSettingsActions()`  [EXTRACTED]
  app.js → app.js  _Bridges community 9 → community 5_
- `addGroceryManual()` --calls--> `navigate()`  [EXTRACTED]
  app.js → app.js  _Bridges community 8 → community 5_
- `openModal()` --calls--> `animateModalIn()`  [EXTRACTED]
  app.js → app.js  _Bridges community 6 → community 4_
- `Recipe Form` --references--> `Recipe Details Section`  [EXTRACTED]
  index.html → index.html  _Bridges community 2 → community 7_

## Hyperedges (group relationships)
- **AI Agent Skill + Obsidian CLI + Vault Integration Pattern** — github_com_pablo_mano_obsidian_cli_skill_obsidiancli, github_com_pablo_mano_obsidian_cli_skill_obsidian_desktop, github_com_pablo_mano_obsidian_cli_skill_obsidian_vault [EXTRACTED 0.95]
- **Multi-Agent Platform Skill Compatibility (Claude Code, Cursor, Cortex Code)** — github_com_pablo_mano_obsidian_cli_skill_claude_code, github_com_pablo_mano_obsidian_cli_skill_cursor, github_com_pablo_mano_obsidian_cli_skill_cortex_code [EXTRACTED 0.90]
- **Vault Command Categories (Files, Daily Notes, Search) operate on Obsidian Vault** — github_com_pablo_mano_obsidian_cli_skill_file_commands, github_com_pablo_mano_obsidian_cli_skill_daily_note_commands, github_com_pablo_mano_obsidian_cli_skill_search_commands [EXTRACTED 0.90]
- **Recipe Creation Flow** — index_add_recipe_modal, index_manual_add, index_create_recipe_modal [INFERRED 0.90]
- **Meal Type Tags** — index_tag_breakfast, index_tag_lunch, index_tag_dinner [EXTRACTED 1.00]
- **Recipe Time Metadata** — index_prep_time, index_cook_time, index_recipe_details [EXTRACTED 1.00]

## Communities

### Community 1 - "Obsidian CLI & AI Agents"
Cohesion: 0.23
Nodes (15): Claude Code, Claude Plugin Marketplace Manifest (.claude-plugin/marketplace.json), Cortex Code, Cursor IDE, Daily Notes Commands (daily, daily:read, daily:append, daily:prepend, daily:path), Developer Commands (eval, dev:screenshot, dev:debug, dev:console, devtools), File Management Commands (read, create, append, prepend, move, rename, delete), IPC Communication Protocol (+7 more)

### Community 2 - "Recipe Entry UI"
Cohesion: 0.15
Nodes (15): Add Recipe Choice Modal, Create Recipe Modal, Image Upload Area, Import Recipe from JSON, Ingredients Section, Instructions Section, Manual Recipe Entry, Recipe Form (+7 more)

### Community 3 - "App Shell & Pages"
Cohesion: 0.18
Nodes (14): app.js, Cook Mode, Grocery List Page, Header, Lightbox Image Viewer, Main App Container, Recipe Picker Modal, Recipe Viewer Page (+6 more)

### Community 4 - "Cook Mode & Animations"
Cohesion: 0.25
Nodes (9): animateModalIn(), bindCookTimer(), clearTimer(), fmtTime(), openChoiceModal(), openCookMode(), openPicker(), openViewModal() (+1 more)

### Community 5 - "Data Binding Layer"
Cohesion: 0.29
Nodes (7): applyFilters(), bindFilterControls(), bindGroceryActions(), bindPlannerActions(), bindRecipeActions(), closeMenu(), navigate()

### Community 6 - "Form State Management"
Cohesion: 0.33
Nodes (6): clearCustomTags(), clearImagePreview(), initFormRows(), openModal(), resetTagState(), setImagePreview()

### Community 7 - "Recipe Metadata Fields"
Cohesion: 0.4
Nodes (5): Calories Field, Cook Time Field, Estimated Cost Field, Prep Time Field, Recipe Details Section

### Community 8 - "Grocery Actions"
Cohesion: 0.67
Nodes (3): addGroceryManual(), addToGrocery(), saveGrocery()

### Community 9 - "Settings Module"
Cohesion: 0.67
Nodes (3): applySettings(), bindSettingsActions(), saveSettings()

### Community 10 - "Recipe Rendering"
Cohesion: 1.0
Nodes (2): allTags(), renderRecipes()

### Community 11 - "Custom Tag System"
Cohesion: 1.0
Nodes (2): addCustomTagPill(), commitCustomTag()

## Knowledge Gaps
- **22 isolated node(s):** `Plugin Management Commands (plugin:enable/disable/install/uninstall)`, `Developer Commands (eval, dev:screenshot, dev:debug, dev:console, devtools)`, `Rationale: CLI communicates over IPC requiring desktop app to be running`, `Header`, `Settings Page` (+17 more)
  These have ≤1 connection - possible missing edges or undocumented components.
- **Thin community `Recipe Rendering`** (2 nodes): `allTags()`, `renderRecipes()`
  Too small to be a meaningful cluster - may be noise or needs more connections extracted.
- **Thin community `Custom Tag System`** (2 nodes): `addCustomTagPill()`, `commitCustomTag()`
  Too small to be a meaningful cluster - may be noise or needs more connections extracted.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `Recipe Form` connect `Recipe Entry UI` to `Recipe Metadata Fields`?**
  _High betweenness centrality (0.029) - this node is a cross-community bridge._
- **What connects `Plugin Management Commands (plugin:enable/disable/install/uninstall)`, `Developer Commands (eval, dev:screenshot, dev:debug, dev:console, devtools)`, `Rationale: CLI communicates over IPC requiring desktop app to be running` to the rest of the system?**
  _22 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `Modal Close Handlers` be split into smaller, more focused modules?**
  _Cohesion score 0.12 - nodes in this community are weakly interconnected._
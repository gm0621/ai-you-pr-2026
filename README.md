# AI × YOU｜2026 Personal Review

Gimmy 的年度自評網頁簡報。簡報包含講者備忘錄、全螢幕播放與數字快捷鍵。

## 換電腦繼續開發

用有儲存庫權限的 GitHub 帳號登入，然後 clone 專案。專案使用純 HTML、CSS 和 JavaScript，本機預覽只需要 Python 3。

```bash
git clone https://github.com/gm0621/ai-you-pr-2026.git
cd ai-you-pr-2026
python3 -m http.server 8080 --bind 127.0.0.1 --directory dist
```

開啟 [簡報封面](http://127.0.0.1:8080/) 或直接到 [組織轉型](http://127.0.0.1:8080/#okr)。在第二台電腦既有的 checkout 裡，用 `git pull --ff-only` 更新後再開始修改。

## 檔案和播放邏輯

| 檔案 | 用途 |
| --- | --- |
| `dist/index.html` | 投影片內容、播放按鈕、講稿和備查資料 |
| `dist/slides.css` | 投影版面、頁尾、掃光、卡片和轉場 |
| `dist/slides.js` | 路線、步驟、快捷鍵和全螢幕 |
| `dist/assets/` | 封面、品牌素材和操作截圖 |
| `.openai/hosting.json` | 既有 Sites 專案識別及靜態目錄設定 |

- 投影片使用 `section.slide[id]`。網址的 `#id` 和頁面選單用同一個 ID。簡報依頁面順序播放。
- `revealSequences` 定義每頁的步驟和下一個按鈕文字。內容透過 `data-reveal-from`、`data-reveal-until` 控制，`button[data-reveal-step]` 支援直接跳步。重按目前的數字會呼叫該頁的 `replay`，有設定的動畫可從頭重播。
- `.speaker-script` 是講稿，`.speaker-reference` 放細節及來源。各段講稿可直接修改 HTML 中對應的 `template`。
- 新增投影片時，確認網址錨點、頁面選單、章節入口和講稿一起對應。若修改 CSS 或 JavaScript，更新 HTML 中資源網址的 `?v=`，讓已開啟簡報的瀏覽器載入新版。

## 組織轉型的排版、目標與轉場

1. 第一段亮共用規範。第二段左側顯示原始 PHP，右側由同一份原始碼開始逐行換成整理後的程式碼。掃光結束後停在 GitLab 檢查出現的畫面。全螢幕按 `2` 可重播。
2. 再按一次右方向鍵，會先重亮 GitLab 檢查，再接第三段，先亮審查時間縮短 20%，再亮格式退件重工減少 30%。兩張卡各自標示待實測，亮完會停住。全螢幕按 `3` 可重播。
3. 點「看今年已交付的成果」或按右方向鍵，會跑 `openOkrSummary()`。接到三張成果總結卡。從頁面選單直接進年度目標對帳時，由第一步手動開始。

從 AI 協作的品質結語按一次右方向鍵會進入「組織轉型」第一步，依序亮起本機 Pre-Commit 與 GitLab 合併前檢查，然後停住。再按一次右方向鍵，會重亮本機 Pre-Commit 並接到第二步的 PHP 排版示範。第一步按一次左方向鍵會回到六項已展開的 AI 協作畫面。

年度總結沿用既有成果和各自的驗收狀態。組織轉型的 20%、30% 屬於待實測目標，AI 省時與完成度提升也保留待確認。

## 驗證與發布

- 提交前執行 `node --check dist/slides.js` 和 `git diff --check`。以 1280 × 720 全螢幕播放確認頁尾、投影片高度、快捷鍵、簡報路線和講者備忘錄。
- 將修改提交後推到 GitHub 的 `main`，供換電腦同步。要更新公開簡報時，在支援 Sites 的 Codex 環境開啟既有專案，使用 `.openai/hosting.json` 裡的專案識別。先合併 Sites 上其他提交，再用 Sites 的原始碼、版本和部署流程發布相同內容。
- 公開的 [GitHub Pages 簡報](https://gm0621.github.io/ai-you-pr-2026/) 使用 `gh-pages` 分支。提交 `dist/` 的更新後，以 `git subtree push --prefix dist origin gh-pages` 發佈。分享知識庫的 NP → 年度回顧連到這個網址。
- Sites 播放網址是 [AI × YOU｜2026 Personal Review](https://ai-you-pr-2026-gimmy.n-partner-ai-9701.chatgpt.site)。Sites 憑證由原站取得並限當次操作使用。

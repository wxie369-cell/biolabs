# Bio Labs ｜ 生技青年創業孵化平台

[開啟正式網站](https://biolabs.laoshu.workers.dev/)

繁體中文的十週雙軌計畫介紹站。第一期處於籌備階段，題庫為示例。這個版本不受理正式申請。準備單、課程選擇與構想自評只存在當頁記憶體，訪客可自行下載文字檔。只有動畫偏好會寫入 localStorage。

## 課程、關於與準備單

- [課程](https://biolabs.laoshu.workers.dev/#courses) 提供六個核心模組與趨勢選修。十小時核心課程、六小時雙軌實作工坊、四小時選修組成二十小時共同活動。每人可在本頁選三個主題，下載個人清單。許願保留在當頁，未開放正式投票。
- [關於](https://biolabs.laoshu.workers.dev/#about) 介紹成立宗旨、發起人、預計分工，以及企業和業師可以參與的方式。
- 「參與計畫」提供學員、企業、業師三種準備單。下載使用頁面內的原生連結，在瀏覽器產生帶有 UTF-8 BOM 及 CRLF 換行的 TXT 檔。若裝置支援檔案分享，還可從「分享或儲存檔案」開啟系統選單。預覽及複製可獨立使用。

## 編輯與測試

- 在專案根目錄執行 `python3 -m http.server 8000 --directory public`，開啟 http://localhost:8000。
- 修改 `public/index.html` 可更新介紹、第一期規模與常見問題。
- `public/app.js` 內的 routes、goals、courses 及 formDefs 管理十週任務、選組、課程與準備單。
- `public/topics.json` 每筆依序為組別編號（企業 0、創業 1）、領域、題目、追問、起步方法、預計作品。
- `public/site.css` 管理主色、版面、玻璃效果與 CSS 動畫，`public/motion.js` 管理粒子、指標回饋與動態開關。
- 執行 `npm run check` 驗證語法、錨點、題庫，以及三種準備單的檔名、內容更新、編碼和連結清理。使用 Node.js 22 或更新版本。請以 HTTP 預覽 public 目錄。正式部署前，build.mjs 將首頁樣式、標誌與程式放進同一份 HTML，並為兩段腳本產生內容安全政策雜湊。

## Cloudflare Workers

對應儲存庫為 [wxie369-cell/biolabs](https://github.com/wxie369-cell/biolabs)。Cloudflare Workers Builds 使用 main 為正式分支，根目錄為 /。建置指令為 `npm run check`，部署指令為 `npm run deploy`。執行 `pnpm install --frozen-lockfile` 後可用 `node build.mjs && pnpm exec cf deploy ./dist --dry-run` 做本機驗證。只部署產生的 dist 網站內容。CLI 和 Worker 名稱分別由 package.json 和 cloudflare.config.ts 指定。

## 動態設定

以 [Libraries.dev 的 Border Beam](https://libraries.dev/beam) 及 [Gooey](https://libraries.dev/gooey) 為視覺參考，使用原生 CSS、SVG、Canvas 與 JavaScript 實作。未匯入第三方動畫程式。青綠 #63F1DE 為主色，搭配淺藍 #70BFFF、紫色 #B5A0FF。動態可由頁首暫停，預設遵循裝置的減少動態偏好。

| 效果 | 位置 | 速度與操作 |
| --- | --- | --- |
| Ripple | 主要按鈕、題目、選項與切換鈕 | 從按下的位置擴散，640 毫秒 |
| Border beam | 雙軌介紹卡 | 滑入時沿邊框流動，每圈 3.4 秒，手機點按顯示 3.5 秒 |
| Shimmer | 主按鈕、次按鈕與導覽參與按鈕 | 滑入或點按掃光一次，880 毫秒 |
| Skeleton | 專案題庫 | 進入可見範圍前 320 像素開始載入，載入時每 1.55 秒掃光，不額外延遲 |
| Marquee | 題庫領域 | 44 秒一輪，滑入或點按暫停，再點繼續 |
| Parallax | 細胞、霧光與前景 | 隨捲動移動，細胞上限 68 像素，霧光上限 136 像素 |
| Magnetic button | 首尾主按鈕 | 水平最多 7 像素，手機點按後在 380 毫秒內回彈 |
| Spotlight | 首屏與雙軌、題目卡片 | 跟隨指標，手機點按短暫點亮 |
| Gooey | 十週旅程切換鈕 | 兩個色塊在 460 和 810 毫秒移動，SVG 模糊 5.5、對比 19 |
| Text scramble | 切換週次或組別時的 WEEK 字樣 | 每 46 毫秒換字，約 580 毫秒定位，輔助科技讀取固定中文 |

## 素材

細胞主視覺以 OpenAI 內建圖像工具生成。標誌、圖示與線稿為此站繪製。字型使用 Google Fonts 的 [Manrope](https://github.com/google/fonts/tree/main/ofl/manrope) 和 [Noto Sans TC](https://github.com/google/fonts/tree/main/ofl/notosanstc) 網頁子集，授權文件隨附於 public/fonts。新增文字若不在子集中，將使用系統字體。

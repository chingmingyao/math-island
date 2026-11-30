# 數學小島

適合大班到小一孩子的繁體中文互動數學網站。純 HTML、CSS 與 JavaScript，沒有安裝步驟、後端或 API 金鑰。

## 開始玩

直接用瀏覽器開啟 `index.html`。也可以在專案目錄執行 `python -m http.server 8000`，開啟 `http://localhost:8000`。

## 七個遊戲

- 魔法位值屋：收集十個一打包成十，再收集十個十打包成百；可拆開檢查數量守恆。
- 九九乘法樂園：等量果籃、逐籃收集、跳數與連加，搭配乘法測驗。
- 滴答時鐘：整點、半點、5 分鐘的撥鐘教學與任務；時針隨分鐘同步移動。
- 湊十暖身站：十格草莓陣，探索 10 的合成與分解。
- 小小超市：1、10、100、1000 元付款與換錢。
- 海底數數泡泡：點魚計數、數量與數字配對。
- 火箭集十任務：用 1、2、5 格能量湊出 5～10，剛好裝滿後發射。

## 語音與紀錄

「聲音設定」可試聽、選擇中文聲音及調整語速。程式會優先選擇裝置公開的自然中文聲音，並在聲音清單載入時更新。聲音品質取決於瀏覽器及作業系統，沒有中文聲音時可能使用系統預設朗讀；無語音支援也能操作遊戲。部分系統聲音需要網路。

學習紀錄及聲音設定使用 localStorage，僅保存在目前瀏覽器。清除網站資料會移除紀錄；不同裝置不會同步。以檔案開啟與 GitHub Pages 開啟時，紀錄各自獨立。

## GitHub Pages

將專案檔案放入 GitHub 儲存庫根目錄。在儲存庫 **Settings → Pages → Build and deployment** 選擇 **Deploy from a branch**，再選擇上傳檔案的分支與 **/(root)**，儲存即可。此網站使用相對路徑，可部署於專案子路徑。

不需 npm 或建置指令。公開的 GitHub Pages 網頁可供知道網址的人使用；若需要非公開存取，先確認帳號方案及組織政策是否支援。

參考：[GitHub Pages 發布來源設定](https://docs.github.com/en/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site)、[瀏覽器可用語音清單](https://developer.mozilla.org/en-US/docs/Web/API/SpeechSynthesis/getVoices)。

## 驗證

有 Node.js 時執行 `node --test tests/core.test.cjs`，檢查進位、遊戲回合、獎勵與語音選擇。

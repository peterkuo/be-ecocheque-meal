# be-ecocheque-meal 接手紀錄

## 專案定位與地區標記
- **產品名稱**：BE Meal & Eco Cheques（中文：比利時餐券與福利包淨值／荷蘭語：BE Maaltijd- & Ecocheques）
- **Slug / Repo**：`be-ecocheque-meal` / `peterkuo/be-ecocheque-meal`（**待 GH 發布員統一建倉、推送、啟用 Pages 與投遞 directory-queue**）
- **地區分類**：**(A) 類硬法規／硬格式地區限定 App**，ISO 3166-1 alpha-2 地區代碼：**`BE`**（`index.html` 已標記 `data-region="BE"`，公開清單須標記 `data-region="BE"`）。
- **語系政策**：Beta 期產品內文 UI 提供 `nl` + `en`（其餘首選語系回退 `en`）；`#language` 依 **R127** 收折於「？」彈窗頂端，維持手機頂列單行 `45.7px ≤ 56px`。`tools/directory-names.json` 已填齊全 18 語系簡短名稱並附比利時地區標示（轉正式版前依 `languages.md` 補齊 18 語系 UI 與 Persona QA）。
- **目前版本**：`v001 · Beta`（`version.js` 為 `v001`，頁首低調純文字顯示 `v001 · Beta by TaiOne`）。

## 核心功能與雙導流規範
- **餐券（Maaltijdcheques，`calc.js`）**：預設比利時標準上限 `€8.00/天`（雇主 `€6.91` + 員工最低 `€1.09`），同時提供 2026 皇家法令 CAO 上限 `€10.00/天`（雇主 `€8.91` + 員工 `€1.09`）與自訂模式；支援工作天數與 `Date.UTC` 跨日區間工作日小幫手。
- **環保券（Ecocheques，CAO nr. 98）**：`€250/年` 上限並依 FTE % 比例檢核合規性。
- **居家辦公津貼（Thuiswerkvergoeding）**：預設 `€164.21/月`（2026/09 起 RSZ 免稅上限，並附 `€160.99` / `€157.83` 歷史預設），可於摺疊進階區加選私人網路 `+€20/月`、私人電腦 `+€20/月`、自訂邊際稅率與雇主 RSZ 費率。
- **淨值 vs 稅前等價比較**：以整數歐分與基點運算（含 13.07% 員工 RSZ 與邊際 PIT），顯示員工免稅淨收益、等價稅前薪資、雇主成本比較與節省率、純 CSS 比例條與 A4 乾淨列印（`@media screen` 版 R105）。
- **雙導流按鈕**：
  - `#moreApps` 固定置於「？」彈窗底部（`#feedback` 旁），指向 `https://peterkuo.github.io/webApps/`，主頁無該連結。
  - `#share` 依 R053 置於主頁結果比較操作列（附可讀比較摘要與 `#s=...` 隱私連結）。

## 18 語系一句話自然簡介草稿（R040，供 directory-queue 上架使用）
- **en**：Compare Belgian Maaltijdcheques (€8/€10), Ecocheques (€250/yr), and home-office allowance against gross salary equivalent offline (Belgium only).
- **zh-TW**：離線試算比利時餐券（每日 €8/€10）、環保券（每年 €250）與居家辦公津貼之免稅淨值與等價稅前薪資（僅適用比利時）。
- **zh-CN**：离线试算比利时餐券（每日 €8/€10）、环保券（每年 €250）与居家办公津贴的免税净值及等价税前薪资（仅适用比利时）。
- **ja**：ベルギーの食事券（日額€8/€10）、エコ券（年額€250）、在宅勤務手当の手取り価値と総支給換算をオフラインで比較します（ベルギー専用）。
- **ko**：벨기에 식권(일 €8/€10), 에코체크(연 €250), 재택근무 수당의 비과세 순가치와 세전 급여 환산액을 오프라인으로 비교합니다(벨기에 전용).
- **es**：Compara offline en Bélgica el valor neto de cheques comida (€8/€10), ecocheques (€250/año) y teletrabajo frente al salario bruto equivalente.
- **pt**：Compare offline na Bélgica o valor líquido de vales-refeição (€8/€10), ecocheques (€250/ano) e teletrabalho face ao salário bruto equivalente.
- **fr**：Comparez hors ligne en Belgique la valeur nette des chèques-repas (8 €/10 €), éco-chèques (250 €/an) et frais de télétravail au salaire brut équivalent.
- **de**：Vergleichen Sie offline in Belgien den Nettowert von Essensschecks (€8/€10), Ökoschecks (€250/Jahr) und Homeoffice-Pauschale mit dem Bruttogehalt.
- **it**：Confronta offline in Belgio il valore netto di buoni pasto (€8/€10), eco-buoni (€250/anno) e indennità smart working con lo stipendio lordo equivalente.
- **ru**：Офлайн-калькулятор налоговой выгоды бельгийских талонов на обед (€8/€10), эко-чеков (€250/год) и компенсации удалённой работы против брутто-зарплаты (Бельгия).
- **tr**：Belçika'da yemek çekleri (€8/€10), eko çekler (€250/yıl) ve evden çalışma ödeneğinin net değerini brüt maaş karşılığıyla çevrimdışı karşılaştırın.
- **ar**：قارن دون إنترنت صافي قيمة قسائم الوجبات (€8/€10) والقسائم البيئية (€250/سنة) وبدل العمل المنزلي مقابل الراتب الإجمالي المكافئ في بلجيكا فقط.
- **hi**：बेल्जियम में भोजन वाउचर (€8/€10), इको-वाउचर (€250/वर्ष) और होम-ऑफ़िस भत्ते के कर-मुक्त शुद्ध मूल्य की समतुल्य सकल वेतन से ऑफ़लाइन तुलना करें।
- **bn**：বেলজিয়ামের খাবার ভাউচার (€8/€10), ইকো-ভাউচার (€250/বছর) এবং হোম-অফিস ভাতার করমুক্ত নিট মূল্য সমতুল্য মোট বেতনের সাথে অফলাইনে তুলনা করুন।
- **id**：Bandingkan offline nilai bersih bebas pajak voucher makan (€8/€10), ecocheque (€250/tahun), dan tunjangan kerja dari rumah terhadap gaji bruto di Belgia.
- **vi**：So sánh ngoại tuyến tại Bỉ giá trị ròng miễn thuế của phiếu ăn (€8/€10), phiếu sinh thái (€250/năm) và phụ cấp làm việc tại nhà so với lương gộp tương đương.
- **th**：คำนวณและเปรียบเทียบมูลค่าสุทธิปลอดภาษีของคูปองอาหาร (€8/€10), อีโคคูปอง (€250/ปี) และค่าทำงานที่บ้านกับเงินเดือนก่อนหักภาษีแบบออฟไลน์ (เฉพาะเบลเยียม)

## 本機預覽、測試與品質閘門結果
- `node tools/icons.mjs`：PASS（產出專屬幾何票券 PNG 180/192/512）
- `node tools/prepare-preview.mjs`：PASS（`v001`，建置 `offline.html`）
- `node --test tools/verify.mjs`：20/20 PASS（含 `LAW_META`、`Date.UTC` 跨期與工作日檢核、€8/€10 餐券／€250 環保券／€164.21 居家辦公整數歐分守恆、`nl`+`en` 語系回退、18 語 `directory-names.json`、雙導流白名單與 SW 一致性）
- `node C:\projects\webApp\webapp-kit\tools\stability-lint.mjs be-ecocheque-meal --strict`：PASS（0 error, 0 warn）
- `node C:\projects\webApp\webapp-kit\tools\stability-smoke.mjs be-ecocheque-meal`：PASS（8/8 gates）
- **雙端實機量測（隔離 Context R160）**：
  - 桌機 `1280×800`：`headerH=44px`、`shRatio=1.08`、`scrollW=1265 === clientW=1265`（完整首屏呈現）
  - 手機 `390×844`：Tab1 `headerH=45.7px`、`shRatio=1.49`、`scrollW=390 === clientW=390`；Tab2 `shRatio=1.49`、`scrollW=390 === clientW=390`
- **獨立唯讀「評審團 2.1」最終評分**：**96 / 100（PASS）**（初評 94 分 → 修齊 3 項 P2 微調後複檢 **96 / 100，零 P0 / 零 P1 / 零未解 P2**；R105/R110/R099/R053/R127/R130 全數 Pass）。

## GitHub 儲存庫、Pages 與公開目錄狀態
- **本機 Git**：已初始化 `main` 分支並完成乾淨本機提交（`v001 · Beta`）。
- **待辦（GH 單線解耦）**：**待 GH 發布員統一建倉（`peterkuo/be-ecocheque-meal`，Public）、推送 `main`、啟用 GitHub Pages（`main` `/` 根目錄）與投遞 `directory-queue`（標註 `data-region="BE"`、`Beta` 標籤）**。
- **預計 Pages 正式網址**：`https://peterkuo.github.io/be-ecocheque-meal/`
- **Local 測試清單**：已透過 `catalog.mjs --add be-ecocheque-meal "BE Meal & Eco Cheques"` 登記。

## 法規常數與免責依據
- `calc.js` 導出 `LAW_META = { region: 'BE', taxYear: '2025-2026', effectiveFrom: '2025-01-01', reviewDue: '2027-01-01', authority: 'RSZ / ONSS & FOD Financiën / SPF Finances', officialUrl: ... }`；系統日期達 `reviewDue` 自動顯示 `#lawExpiryBanner` 低調黃條提醒核對最新官方公告，同時維持開放試算。
- 主畫面結果區底部與「？」說明彈窗均含三要素免責：「僅供本機試算參考／非正式法律、稅務或人資意見／2025–2026 年度與 RSZ/ONSS & FOD Financiën 來源」。

## GitHub 發布紀錄（GH 發布員）
- **發布時間**：2026-12-27T18:24:11.397Z
- **GitHub 儲存庫**：https://github.com/peterkuo/be-ecocheque-meal（Public，分支 `main`）
- **Pages 來源**：`main` 根目錄（`/`）
- **正式網址**：https://peterkuo.github.io/be-ecocheque-meal/
- **發布版號**：v001
- **公關佇列**：已透過 `publish-app.mjs be-ecocheque-meal --sync --queue` 投遞至 `webApps` 待合批收錄。

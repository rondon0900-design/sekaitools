// セカイツールズ 無料計算ツールの計算部分（ブラウザと node テストで共用）
(function (root) {
  function num(v) { var n = Number(v); return isFinite(n) ? n : 0; }

  // 生活費と稼働時間から最低時給・見積額を逆算
  function hourly(o) {
    var need = num(o.living) + num(o.expense);            // 月に必要な手取り＋経費
    var taxRate = Math.min(Math.max(num(o.taxRate), 0), 90) / 100;
    var hours = num(o.hours) * Math.min(Math.max(num(o.billable), 1), 100) / 100;
    if (hours <= 0) return null;
    var gross = need / (1 - taxRate);                     // 税・社会保険を引く前に必要な売上
    var minHourly = Math.ceil(gross / hours);
    var quote = Math.ceil(minHourly * num(o.taskHours) * (1 + num(o.buffer) / 100) / 1000) * 1000;
    return { monthlySales: Math.ceil(gross), billableHours: hours, minHourly: minHourly, quote: quote };
  }

  // 源泉徴収税額（報酬・料金。所得税＋復興特別所得税）
  function withholding(amount) {
    amount = Math.max(0, Math.floor(num(amount)));
    if (amount <= 1000000) return Math.floor(amount * 0.1021);
    return Math.floor((amount - 1000000) * 0.2042) + 102100;
  }

  // 請求額：消費税は書類ごと・税率ごとに1回端数処理（切り捨て）
  function invoice(o) {
    var base = Math.max(0, Math.floor(num(o.amount)));
    var tax = Math.floor(base * num(o.taxRate) / 100);
    var wh = o.withholding ? withholding(base) : 0;
    return { base: base, tax: tax, withholding: wh, total: base + tax - wh };
  }

  // フリマの利益：手数料は1円未満切り捨て
  function flea(o) {
    var price = Math.max(0, Math.floor(num(o.price)));
    var fee = Math.floor(price * num(o.feeRate) / 100);
    var profit = price - fee - num(o.shipping) - num(o.cost) - num(o.packing);
    return { fee: fee, profit: profit, margin: price ? Math.round(profit / price * 1000) / 10 : 0 };
  }

  var api = { hourly: hourly, withholding: withholding, invoice: invoice, flea: flea };
  if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.SekaiCalc = api;
})(this);

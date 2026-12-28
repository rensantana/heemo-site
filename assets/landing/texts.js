// Os textos do idioma da página e o jeito de escrever dinheiro nele.
export const texts = JSON.parse(document.getElementById('texts').textContent);

const { lang, moeda_regiao: region, moeda_codigo: currency } = texts;
const amountFormat = new Intl.NumberFormat(region, { minimumFractionDigits: 2 });
const moneyFormat = new Intl.NumberFormat(region, { style: 'currency', currency });
const roundMoneyFormat = new Intl.NumberFormat(region, { style: 'currency', currency, maximumFractionDigits: 0 });
const wholeFormat = new Intl.NumberFormat(region);

export const formatAmount = (cents) => amountFormat.format(cents / 100);
export const formatMoney = (cents) => moneyFormat.format(cents / 100);
export const formatWhole = (units) => wholeFormat.format(units);
export const formatRoundMoney = (units) => roundMoneyFormat.format(units);
export const capitalize = (text) => text.charAt(0).toLocaleUpperCase(lang) + text.slice(1);
export const fill = (template, values) => template.replace(/\{(\w+)\}/g, (_, key) => values[key]);

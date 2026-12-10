export const countryCurrencies = [
  { code:"DE", name:"آلمان", currency:"EUR" }, { code:"IR", name:"ایران", currency:"IRR" },
  { code:"US", name:"آمریکا", currency:"USD" }, { code:"GB", name:"بریتانیا", currency:"GBP" },
  { code:"CN", name:"چین", currency:"CNY" }, { code:"AE", name:"امارات", currency:"AED" },
  { code:"TR", name:"ترکیه", currency:"TRY" }, { code:"IN", name:"هند", currency:"INR" },
  { code:"PK", name:"پاکستان", currency:"PKR" }, { code:"CA", name:"کانادا", currency:"CAD" },
  { code:"AU", name:"استرالیا", currency:"AUD" }, { code:"CH", name:"سوئیس", currency:"CHF" },
  { code:"JP", name:"ژاپن", currency:"JPY" }, { code:"KR", name:"کره جنوبی", currency:"KRW" },
  { code:"BR", name:"برزیل", currency:"BRL" }, { code:"SA", name:"عربستان", currency:"SAR" },
  { code:"QA", name:"قطر", currency:"QAR" }, { code:"KW", name:"کویت", currency:"KWD" },
  { code:"IQ", name:"عراق", currency:"IQD" }, { code:"FR", name:"فرانسه", currency:"EUR" },
  { code:"IT", name:"ایتالیا", currency:"EUR" }, { code:"ES", name:"اسپانیا", currency:"EUR" },
  { code:"NL", name:"هلند", currency:"EUR" }, { code:"AT", name:"اتریش", currency:"EUR" },
  { code:"BE", name:"بلژیک", currency:"EUR" }, { code:"PL", name:"لهستان", currency:"PLN" },
  { code:"SE", name:"سوئد", currency:"SEK" }, { code:"NO", name:"نروژ", currency:"NOK" },
  { code:"DK", name:"دانمارک", currency:"DKK" }, { code:"NZ", name:"نیوزیلند", currency:"NZD" },
  { code:"ZA", name:"آفریقای جنوبی", currency:"ZAR" }, { code:"EG", name:"مصر", currency:"EGP" },
  { code:"NG", name:"نیجریه", currency:"NGN" }, { code:"MY", name:"مالزی", currency:"MYR" },
  { code:"SG", name:"سنگاپور", currency:"SGD" },
] as const

export const currencyByCountry: Record<string, string> = Object.fromEntries(
  countryCurrencies.map(country => [country.code, country.currency])
)

// Расчёт с гостем (settlement с бэкенда): комиссия агента, переезд между апартаментами, сумма к оплате.
// Роли без права booking.field.settlement его не получают — тогда показываем обычную оплату при заезде.

const texts = {
  ru: {
    movedFrom: 'Переезд из', movedTo: 'Переезд в',
    ourPart: 'наша часть', commission: 'комиссия', forRooms: 'За',
    agent: 'агент',
    paidWith: 'Оплата при заезде в', fromGuest: 'с гостя',
    depositTaken: 'Депозит взят при первом заезде', depositKeep: 'депозит не возвращать',
  },
  en: {
    movedFrom: 'Moves from', movedTo: 'Moves to',
    ourPart: 'our part', commission: 'commission', forRooms: 'For',
    agent: 'agent',
    paidWith: 'Paid at check-in to', fromGuest: 'from the guest',
    depositTaken: 'Deposit taken at the first check-in', depositKeep: 'do not return the deposit',
  },
}

const tr = (lang) => texts[lang] ?? texts.ru

// 59100 → «59 100»
export function money(value) {
  return String(value ?? 0).replace(/\B(?=(\d{3})+$)/g, ' ')
}

function shortDate(iso, lang) {
  const m = String(iso ?? '').match(/^(\d{4})-(\d{2})-(\d{2})/)
  if (!m) return ''
  return new Date(+m[1], +m[2] - 1, +m[3]).toLocaleDateString(lang === 'en' ? 'en-US' : 'ru-RU', { day: 'numeric', month: 'short' })
}

// Сколько взять с гостя при этом заезде: { amount, from }
export function checkInPayment(booking, lang) {
  const s = booking.settlement
  if (!s) return { amount: booking.reservation_info?.payment_on_checkin ?? 0, from: '' }
  if (s.paid_with) return { amount: 0, from: '' }
  return { amount: s.guest_payment, from: s.commission_total ? tr(lang).fromGuest : '' }
}

// Пояснение к сумме: из чего она складывается и за какие апартаменты
export function paymentLines(s, lang) {
  if (!s) return []
  const t = tr(lang)
  if (s.paid_with) return [`${t.paidWith} ${s.paid_with.room_number}, ${shortDate(s.paid_with.check_in, lang)}`]

  const lines = []
  const agent = s.commission_agent || t.agent
  if (s.commission_total) {
    lines.push(`${money(s.guest_payment)} = ${money(s.our_payment)} ${t.ourPart} + ${money(s.commission_total)} ${t.commission} (${agent})`)
  }
  if (s.paid_rooms?.length > 1) lines.push(`${t.forRooms} ${s.paid_rooms.join(' + ')}`)
  return lines
}

export function movedFromLine(s, lang) {
  return s?.moved_from ? `${tr(lang).movedFrom} ${s.moved_from.room_number}` : ''
}

export function movedToLine(s, lang) {
  return s?.moved_to ? `${tr(lang).movedTo} ${s.moved_to.room_number}, ${shortDate(s.moved_to.check_in, lang)}` : ''
}

export const depositTakenText = (lang) => tr(lang).depositTaken
export const depositKeepText = (lang) => tr(lang).depositKeep

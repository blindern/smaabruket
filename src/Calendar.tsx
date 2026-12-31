import {
  addDays,
  format,
  getISOWeek,
  isFirstDayOfMonth,
  isMonday,
  isSameDay,
  isToday,
} from 'date-fns'
import React from 'react'

const availabilityUrl =
  'https://foreningenbs.no/smaabruket-availability-api/availability'

const months = [
  'januar',
  'februar',
  'mars',
  'april',
  'mai',
  'juni',
  'juli',
  'august',
  'september',
  'oktober',
  'november',
  'desember',
]

function getMonthName(date: Date) {
  return months[date.getMonth()]!
}

interface Booking {
  from: string
  until: string
  type: string
}

interface ApiData {
  bookings: Booking[]
  first: string
  until: string
}

interface State {
  data: ApiData | null
  loading: boolean
}

interface Day {
  date: Date
  type: string | null
}

type WeekDays = [Day, Day, Day, Day, Day, Day, Day]

interface Week {
  weeknumber: number
  days: WeekDays
}

const statuses = {
  ledig: 'Ledig',
  reservert: 'Reservert',
  'reservert-hs': 'Reservert av hyttestyret',
  beboerhelg: 'Reservert for beboere',
  utleid: 'Opptatt',
}

type Status = keyof typeof statuses

function getStatus(type: string | null): Status {
  switch (type) {
    case null:
      return 'ledig'
    case 'RESERVERT':
      return 'reservert'
    case 'RESERVERT-HS':
      return 'reservert-hs'
    case 'BEBOERHELG':
      return 'beboerhelg'
  }
  return 'utleid'
}

const weekdays = [
  'mandag',
  'tirsdag',
  'onsdag',
  'torsdag',
  'fredag',
  'lørdag',
  'søndag',
]

/** Shows only the first three letters on narrow screens. */
const Shortened = ({ children }: { children: string }) => (
  <>
    {children.slice(0, 3)}
    <span className='wide-only'>{children.slice(3)}</span>
  </>
)

const DayCell = ({ day, showMonth }: { day: Day; showMonth: boolean }) => {
  const status = getStatus(day.type)
  const dayOfMonth = day.date.getDate()
  const classNames = [
    status,
    isToday(day.date) && 'today',
    dayOfMonth <= 7 && 'first-week',
    dayOfMonth === 1 && 'first-day',
  ]

  return (
    <td className={classNames.filter(Boolean).join(' ')}>
      <span className='date'>
        {dayOfMonth}
        {showMonth && '.'}
      </span>{' '}
      {showMonth && (
        <span className='month'>
          <Shortened>{getMonthName(day.date)}</Shortened>
        </span>
      )}
      {status !== 'ledig' && <span className='status'>{statuses[status]}</span>}
      {isToday(day.date) && <span className='status'>I dag</span>}
    </td>
  )
}

function buildDays(first: string, until: string): Date[] {
  const result = []

  let date = new Date(first)
  const untilDate = new Date(until)
  const untilTime = untilDate.getTime()

  while (date.getTime() < untilTime && !isSameDay(date, untilDate)) {
    result.push(date)
    date = addDays(date, 1)
  }

  return result
}

interface BookingTypes {
  [date: string]: string
}

function getBookingDateTypes(data: Booking[]) {
  return data.reduce<BookingTypes>((acc, booking) => {
    buildDays(booking.from, booking.until).forEach((date) => {
      acc[format(date, 'yyyy-MM-dd')] = booking.type
    })
    return acc
  }, {})
}

function getWeekDays(firstDay: Date, bookingTypes: BookingTypes) {
  const days = []
  for (let i = 0; i < 7; i++) {
    const date = addDays(firstDay, i)
    const dateFormatted = format(date, 'yyyy-MM-dd')

    days.push({
      date,
      type: bookingTypes[dateFormatted] ?? null,
    })
  }

  return days as WeekDays
}

function convertToWeeks(
  bookings: Booking[],
  first: string,
  until: string,
): Week[] {
  if (!isMonday(new Date(first))) {
    throw Error('Expected first date to be a monday')
  }

  const bookingTypes = getBookingDateTypes(bookings)

  const weeks: Week[] = []

  let date = new Date(first)
  const untilDate = new Date(until)
  const untilTime = untilDate.getTime()
  while (date.getTime() < untilTime && !isSameDay(date, untilDate)) {
    weeks.push({
      days: getWeekDays(date, bookingTypes),
      weeknumber: getISOWeek(date),
    })
    date = addDays(date, 7)
  }

  return weeks
}

async function getUpcomingEvents() {
  const response = await fetch(availabilityUrl, {
    headers: {
      Accept: 'application/json',
    },
  })

  if (!response.ok) {
    throw new Error(response.statusText)
  }

  return response.json() as unknown as ApiData
}

const Calendar: React.FC = () => {
  const [state, setState] = React.useState<State>(() => ({
    data: null,
    loading: true,
  }))

  React.useEffect(() => {
    let mounted = true

    getUpcomingEvents()
      .then((data) => {
        if (mounted) {
          setState({
            data,
            loading: false,
          })
        }
      })
      .catch((err: unknown) => {
        if (mounted) {
          console.error('Failed fetching data', err)
          setState({
            data: null,
            loading: false,
          })
        }
      })

    return () => {
      mounted = false
    }
  }, [])

  if (state.loading) {
    return <p>Henter oversikt over bookinger...</p>
  }

  const data = state.data

  if (data == null) {
    return (
      <p>
        <b>Kalenderen er for øyeblikket ikke tilgjengelig.</b> Ta kontakt for
        informasjon om ledige datoer.
      </p>
    )
  }

  const weeks: Week[] = convertToWeeks(data.bookings, data.first, data.until)

  return (
    <>
      <ul className='legend'>
        {Object.entries(statuses).map(([status, label]) => (
          <li key={status} className={status}>
            {label}
          </li>
        ))}
      </ul>
      <table className='calendar'>
        <thead>
          <tr>
            <th>Uke</th>
            {weekdays.map((weekday, i) => (
              <th key={weekday}>
                <Shortened>{weekday}</Shortened>
                <small>
                  til <Shortened>{weekdays[(i + 1) % 7]!}</Shortened>
                </small>
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {weeks.map((week, weekIdx) => (
            <tr key={week.days[0].date.toISOString()}>
              <th>{week.weeknumber}</th>
              {week.days.map((day, dayIdx) => (
                <DayCell
                  key={day.date.toISOString()}
                  day={day}
                  showMonth={
                    isFirstDayOfMonth(day.date) ||
                    (weekIdx === 0 && dayIdx === 0)
                  }
                />
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </>
  )
}

export default Calendar

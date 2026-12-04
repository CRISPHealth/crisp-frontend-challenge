import { formatLabel } from './formatlabel.js'
import { getTranslation } from './gettranslation.js'

export const formatDuration = (milliseconds) => {
  if (milliseconds === null) return getTranslation('noDuration')

  const totalMinutes = Math.floor(milliseconds / 60000)
  
  if (totalMinutes < 1) return getTranslation('underOneMinute')

  if (totalMinutes < 60) return formatLabel(getTranslation('minutes'), { minutes: totalMinutes })

  const totalHours = Math.floor(totalMinutes / 60)
  const minutes = totalMinutes % 60

  if (totalHours < 24) return formatLabel(getTranslation('hoursAndMinutes'), { hours: totalHours, minutes })

  const days = Math.floor(totalHours / 24)
  const hours = totalHours % 24
  const label = days === 1 ? 'oneDayHoursAndMinutes' : 'daysHoursAndMinutes'

  return formatLabel(getTranslation(label), { days, hours, minutes })
}
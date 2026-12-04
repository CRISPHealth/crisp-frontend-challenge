import { useEffect, useState } from 'react'

const localDateKey = (date) => {
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')
  return `${date.getFullYear()}-${month}-${day}`
}

export const useToday = () => {
  const [today, setToday] = useState(() => localDateKey(new Date()))

  useEffect(() => {
    let timer
    const refresh = () => {
      clearTimeout(timer)
      const now = new Date()
      setToday(localDateKey(now))
      const nextMidnight = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1)
      timer = setTimeout(refresh, nextMidnight - now)
    }

    refresh()
    window.addEventListener('focus', refresh)
    return () => {
      clearTimeout(timer)
      window.removeEventListener('focus', refresh)
    }
  }, [])

  return today
}
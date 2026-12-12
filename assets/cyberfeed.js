(() => {
  const base = 'https://www.cyberfeed.tech'
  const feed = document.querySelector('#cf-feed')
  if (!feed) return
  const status = feed.querySelector('[data-status]')
  const stats = feed.querySelector('[data-counts]')
  const stories = feed.querySelector('[data-stories]')
  const date = new Intl.DateTimeFormat('en-US', {month:'short', day:'numeric', timeZone:'UTC'})
  async function refresh() {
    if (document.hidden) return
    try {
      const response = await fetch(base+'/api/summary', {credentials:'omit', referrerPolicy:'no-referrer', signal:AbortSignal.timeout(10000)})
      if (!response.ok) throw Error()
      const data = await response.json()
      if (![data.updated,data.total,data.online,data.reports].every(Number.isSafeInteger) || !data.headlines?.length) throw Error()
      const list = data.headlines.slice(0,3).map(item=>{
        if (!/^(?:[a-f0-9]{20}|CVE-\d{4}-\d{4,12})$/.test(item.id)) throw Error()
        const link=document.createElement('a')
        link.href=base+'/#report/'+item.id
        link.target='_blank'
        link.rel='noopener noreferrer'
        const label=document.createElement('small')
        label.textContent=item.publisher+' · '+date.format(item.date)
        link.append(label,document.createTextNode(item.title))
        return link
      })
      const live=data.live && Date.now()-data.updated<300000
      status.textContent=live?'Live':'Cached'
      status.dataset.live=String(live)
      status.title='Checked '+new Date(data.updated).toLocaleString()
      stats.textContent=data.online+' of '+data.total+' feeds online at check · '+data.reports.toLocaleString('en-US')+' reports'
      stories.replaceChildren(...list)
    } catch {
      status.textContent=stories.querySelector('a')?'Cached':'Offline'
      status.dataset.live='false'
      if (!stories.querySelector('a')) stats.textContent='Headlines are temporarily unavailable.'
    }
  }
  refresh()
  setInterval(refresh,120000)
  document.addEventListener('visibilitychange',refresh)
})()

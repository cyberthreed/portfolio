// Issue #01 flipbook: each leaf has a front (right-hand page) and a back (left-hand page).
const pages = ['magcover.jpg', 'mag04.jpg', 'mag05.jpg', 'mag06.jpg', 'mag07.jpg', 'mag08.jpg', 'mag09.jpg', 'mag10.jpg', 'mag11.jpg',
  'mag12.jpg', 'mag13.jpg', 'mag14.jpg', 'mag15.jpg', 'mag16.jpg', 'mag17.jpg', 'mag18.jpg', 'mag19.jpg', 'magback.jpg']
const names = ['Cover', 'The Internet Is Dead', 'Bubblegum Bloodbath', 'Live Like It’s 2007', 'Your New Digital Experiment', 'Haunted Homepages',
  '10 Killer Skins', 'Videogame Vixen', 'Kill the Feed · Pretty Little Malfunction', 'Back cover']
const book = document.getElementById('book'), where = document.getElementById('where')
const prev = document.querySelector('.io-prev'), next = document.querySelector('.io-next')
const leaves = []
for (let i = 0; i < pages.length; i += 2) {
  const leaf = document.createElement('div'); leaf.className = 'io-leaf'
  const front = document.createElement('div'); front.className = 'io-face'; front.style.backgroundImage = `url("${pages[i]}")`
  const back = document.createElement('div'); back.className = 'io-face io-back'; if (pages[i + 1]) back.style.backgroundImage = `url("${pages[i + 1]}")`
  leaf.append(front, back); book.append(leaf); leaves.push(leaf)
}
let at = 0 // leaves turned so far
let turning = -1, settle = 0
function show() {
  leaves.forEach((leaf, i) => {
    leaf.classList.toggle('is-flipped', i < at)
    // Unturned leaves stack with the next one on top; turned ones with the latest on top.
    // The page that is turning stays above everything until it lands, so it sweeps over the others.
    leaf.style.zIndex = i === turning ? '100' : i < at ? String(i + 1) : String(leaves.length - i + leaves.length)
  })
  // Closed book: centre the cover; open: show both pages; finished: centre the back cover.
  book.style.transform = at === 0 ? 'translateX(-190px)' : at === leaves.length ? 'translateX(190px)' : 'none'
  book.style.transition = 'transform .9s cubic-bezier(.3,.1,.2,1)'
  where.textContent = names[Math.min(at, names.length - 1)]
  prev.disabled = at === 0; next.disabled = at === leaves.length
}
const go = step => {
  const to = Math.max(0, Math.min(leaves.length, at + step))
  if (to === at) return
  turning = step > 0 ? at : to
  at = to; show()
  clearTimeout(settle); settle = setTimeout(() => { turning = -1; show() }, 950)
}
prev.addEventListener('click', () => go(-1)); next.addEventListener('click', () => go(1))
leaves.forEach((leaf, i) => leaf.addEventListener('click', () => go(i < at ? -1 : 1)))
document.addEventListener('keydown', e => { if (e.key === 'ArrowRight') go(1); if (e.key === 'ArrowLeft') go(-1) })
show()

type SceneImage = HTMLImageElement | HTMLCanvasElement

let atmosphere: HTMLDivElement | undefined
let currentImage: SceneImage | undefined

function showAtmosphere(image: SceneImage, chapter: 2 | 3 | 4 | 5) {
  if (!atmosphere) {
    atmosphere = document.createElement('div')
    atmosphere.id = 'sceneAtmosphere'
    atmosphere.setAttribute('aria-hidden', 'true')
    document.body.append(atmosphere)
  }

  const theme = String(chapter)
  if (image === currentImage && atmosphere.dataset.chapter === theme) return

  const previous = atmosphere.dataset.chapter === theme ? atmosphere.lastElementChild : null
  const next = document.createElement('div')
  const source = image instanceof HTMLImageElement ? image.src : image.toDataURL()
  next.className = 'atmosphere-image'
  next.style.backgroundImage = 'url("' + source + '")'

  if (previous) {
    previous.classList.remove('atmosphere-enter')
    next.classList.add('atmosphere-enter')
    next.addEventListener('animationend', () => previous.remove(), {once: true})
    atmosphere.replaceChildren(previous, next)
  } else {
    atmosphere.replaceChildren(next)
  }

  atmosphere.dataset.chapter = theme
  currentImage = image
}

// Draw onto the cleared scene canvas before rendering characters, props or foreground.
export function paintSceneBackground(
  c: CanvasRenderingContext2D, image: SceneImage, chapter: 2 | 3 | 4 | 5, landscape: boolean,
) {
  showAtmosphere(image, chapter)
  c.drawImage(image, 0, 0, 1, 1)

  const mask = landscape ? c.createLinearGradient(0, 0, 1, 0) : c.createLinearGradient(0, 0, 0, 1)
  mask.addColorStop(0, 'transparent')
  mask.addColorStop(.0175, '#ffffff28')
  mask.addColorStop(.035, '#ffffff80')
  mask.addColorStop(.0525, '#ffffffd7')
  mask.addColorStop(.07, 'white')
  mask.addColorStop(.93, 'white')
  mask.addColorStop(.9475, '#ffffffd7')
  mask.addColorStop(.965, '#ffffff80')
  mask.addColorStop(.9825, '#ffffff28')
  mask.addColorStop(1, 'transparent')

  c.save()
  c.globalCompositeOperation = 'destination-in'
  c.fillStyle = mask
  c.fillRect(0, 0, 1, 1)
  c.restore()
}

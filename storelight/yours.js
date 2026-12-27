// Offers the file for this computer. A browser on a Mac doesn't say which processor it has, except Chrome.
const says = navigator.userAgentData
const system = /Android|iPhone|iPad/.test(navigator.userAgent) ? '' : /Mac/.test(navigator.userAgent) ? 'mac' : /Windows/.test(navigator.userAgent) ? 'win' : /Linux/.test(navigator.userAgent) ? 'linux' : ''
if (system) {
  const { architecture } = (await says?.getHighEntropyValues(['architecture']).catch(() => null)) ?? {}
  const arm = architecture ? architecture === 'arm' : system === 'mac'
  const file = { mac: arm ? 'mac-arm64.dmg' : 'mac-x64.dmg', win: arm ? 'win-arm64.exe' : 'win-x64.exe', linux: arm ? 'linux-arm64.AppImage' : 'linux-x86_64.AppImage' }[system]
  const box = document.querySelector('.yours')
  const button = box.querySelector('.button')
  button.href = document.querySelector(`a[href$="${file}"]`).href
  button.textContent = `Download for ${{ mac: arm ? 'Mac with Apple silicon' : 'Mac with Intel', win: arm ? 'Windows on ARM' : 'Windows', linux: 'Linux' }[system]}`
  box.querySelector('.which').textContent = system === 'mac' && !architecture ? 'Is your Mac from before 2021? It may have an Intel processor, which needs the other file below.' : system === 'linux' ? 'This is the AppImage. There is a .deb for Debian and Ubuntu below.' : 'Other systems are below.'
  box.hidden = false
}

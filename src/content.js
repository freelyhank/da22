import frosthold from './assets/horizon.webp'
import portrait from './assets/horizon-portrait.webp'
import frostholdThumb from './assets/horizon-thumb.webp'
import spire from './assets/citadel.webp'
import spireThumb from './assets/citadel-thumb.webp'
import northstar from './assets/northstar.webp'
import northstarThumb from './assets/northstar-thumb.webp'
import haven from './assets/haven.webp'
import bastion from './assets/bastion.webp'
import spireTower from './assets/spire.webp'
import convoy from './assets/camera-convoy.webp'
import convoyMobile from './assets/camera-convoy-mobile.webp'
import fleet from './assets/camera-fleet.webp'
import siege from './assets/camera-siege.webp'
import loss from './assets/city-loss.webp'

export const text = {
  name: 'Nightfalls Protocol',
  skip: 'Skip to content',
  navigation: 'Main navigation',
  menu: 'Open menu',
  closeMenu: 'Close menu',
  sections: { home: 'Home', gameplay: 'Gameplay', world: 'The world', faq: 'FAQ' },
  networkIntro: 'First game on',
  network: 'X Layer',
  okx: 'OKX',
  tagline: 'Build your city, forge alliances, and fight for survival in a world that never sleeps.',
  play: 'Play now',
  trailer: 'Watch trailer',
  film: 'The siege of Ring Bay',
  closeFilm: 'Close trailer',
  filmError: 'The trailer couldn’t load. Close it and try again.',
  audioError: 'Sound is unavailable. Try again in a moment.',
  linksError: 'Some links are unavailable.',
  retry: 'Retry',
  soundOn: 'Sound on',
  soundOff: 'Sound off',
  scroll: 'Scroll to explore',
  scenes: 'City panoramas',
  previous: 'Previous city',
  next: 'Next city',
  gameplay: 'How you fight',
  world: 'Ring Bay',
  map: 'Explore the cities of Ring Bay',
  faq: 'Field guide',
  final: 'Take command',
  social: 'Follow on X (Twitter)',
  contractLabel: 'CA:',
  contractAddress: '0x82859c467e74400f80b95a248dedbb0a5572231b',
  top: 'Back to top',
}

export const cities = [
  {
    id: 'frosthold',
    name: 'Frosthold',
    image: frosthold,
    tower: haven,
    portrait,
    thumbnail: frostholdThumb,
    alt: 'A vast energy ring crowns the towers of Frosthold at sunrise.',
    role: 'Your stronghold',
    description: 'Your first offensive begins beneath the energy ring. Send your siege tanks across the bay and you leave Frosthold exposed to a counterattack.',
  },
  {
    id: 'spire',
    name: 'Cinder Spire',
    image: spire,
    tower: spireTower,
    thumbnail: spireThumb,
    alt: 'A fiery red citadel rises above the far shore of the bay.',
    role: 'Enemy territory',
    description: 'Armored cars guard the approaches to the Spire. Break through, destroy the core, then hold the city against every rival until your alliance secures it.',
  },
  {
    id: 'northstar',
    name: 'Northstar',
    image: northstar,
    tower: bastion,
    thumbnail: northstarThumb,
    alt: 'The lights of Northstar shimmer beneath a green aurora.',
    role: 'Allied stronghold',
    description: 'Across the ice, Northstar flies your alliance flag. Coordinate a rally or send reinforcements to hold the line while your allies are away.',
  },
]

export const features = [
  {
    name: 'Build your stronghold',
    copy: 'Choose a site near supplies. Turn raw materials into fuel and armor, then send your first column out across the ice.',
    image: convoy,
    mobile: convoyMobile,
    alt: 'Tanks roll along the waterfront in Frosthold.',
  },
  {
    name: 'Rally your allies',
    copy: 'Pick a target and a time to strike. Each commander plots a route so your forces arrive together, even from opposite shores.',
    image: fleet,
    alt: 'A formation of aircraft banks over the harbor.',
  },
  {
    name: 'Command the siege',
    copy: 'An enemy column is closing in on your home. Recall the tanks that can make it back in time, or commit everything to the siege.',
    image: siege,
    alt: 'Two armored formations exchange fire outside a snowbound city.',
  },
  {
    name: 'Return from exile',
    copy: 'If your city falls, troops already in the field stay under your command. Lead the survivors to a new site and rebuild for free.',
    image: loss,
    alt: 'Smoke rises from a damaged command core at sunset.',
  },
]

export const questions = [
  {
    question: 'What is Nightfalls Protocol?',
    answer: 'A real-time strategy game played in your browser. Command a city on a shared map, secure supply routes and fight alongside other commanders for control of orbital installations.',
  },
  {
    question: 'How do I start playing?',
    answer: 'Select Play now and sign in with a compatible wallet. Choose First landing to build a city from scratch or Ringfall to take command of Frosthold.',
  },
  {
    question: 'Can I play on my phone?',
    answer: 'Yes. Open the game in a wallet-enabled browser on your phone or computer. Sign in with the same wallet to continue on another device.',
  },
  {
    question: 'What happens when I go offline?',
    answer: 'The shared world keeps running. Your factories produce supplies, your armies keep marching and rival commanders can still attack. Check your reports when you return.',
  },
]

const DIALOGUES = Object.freeze({
  pedestrian: [
    ['Salam! Aşgabatda gezelenç edýärin.', 'Şäheriň köçeleri arassa we giň.'],
    ['Salam, hoş geldiňiz!', 'Ýakyndaky seýilgähe tarap barýan bolsaňyz, öňe gidip görüň.']
  ],
  officeWorker: [
    ['Salam. Men şu töwerekdäki ofisde işleýärin.', 'Iş günüm adatça irden başlanýar.'],
    ['Günüňiz haýyrly bolsun!', 'Merkezi etrapda birnäçe edara we hyzmat nokady bar.']
  ],
  shopkeeper: [
    ['Hoş geldiňiz! Dükan şu ýerde.', 'Gerek zadyňyzy saýlamaga kömek edip bilerin.'],
    ['Salam! Söwda etmäge geldiňizmi?', 'Ýakyn ýerde başga dükanlar hem bar.']
  ],
  restaurantWorker: [
    ['Hoş geldiňiz! Restoran şu ýerde.', 'Menýuda milli tagamlar we içgiler bar.'],
    ['Salam! Naharlanmak isleýärsiňizmi?', 'Restoran agşam hem işleýär.']
  ],
  student: [
    ['Salam! Okuwdan soň şäheri synlaýan.', 'Okuw jaýyna irden barýaryn.'],
    ['Salam!', 'Boş wagtymda seýilgähde gezmegi halaýaryn.']
  ],
  tourist: [
    ['Salam! Aşgabat bilen tanyşýaryn.', 'Şäheriň merkezi böleginde owadan binalar köp.'],
    ['Hoş geldiňiz!', 'Kartadan esasy ugurlary tapyp bilersiňiz.']
  ],
  busPassenger: [
    ['Salam! Awtobus garaşýaryn.', 'Duralga şu köçäniň ugrunda ýerleşýär.'],
    ['Salam!', 'Jemgyýetçilik ulagynyň duralgalary şäheriň esasy ugurlarynda bar.']
  ],
  parkVisitor: [
    ['Salam! Seýilgähde dynç alýaryn.', 'Bu ýerde biraz gezelenç edip, oturgyçda dynç alyp bolýar.'],
    ['Günüňiz gowy geçsin!', 'Agşam seýilgäh has-da janlanýar.']
  ],
  securityStaff: [
    ['Salam. Men şu binanyň howpsuzlygyna jogapkär.', 'Gerek bolsa, golaýdaky girelgäni görkezip bilerin.'],
    ['Hoş geldiňiz.', 'Binanyň düzgünlerini berjaý etmegiňizi haýyş edýärin.']
  ],
  deliveryWorker: [
    ['Salam! Sargytlary eltip berýärin.', 'Şäheriň dürli nokatlaryna ugur alýaryn.'],
    ['Salam!', 'Dükana ýa-da restorana degişli salgyny gözleýän bolsaňyz, belgä serediň.']
  ]
});

const TOPIC_LABELS = Object.freeze({
  greeting: 'Salamlaşmak', directions: 'Ýol soramak', nearby: 'Ýakyndaky ýerler',
  shops: 'Dükanlar', transport: 'Jemgyýetçilik ulagy', general: 'Umumy söhbet'
});

const TOPIC_REPLIES = Object.freeze({
  greeting: ['Sag boluň. Size hem gowy gün arzuw edýärin.', 'Hoş geldiňiz!'],
  directions: ['Esasy köçä çykyp, ýol belgilerine serediň.', 'Mini-kartadan ugur alyp bilersiňiz.'],
  nearby: ['Merkezi seýilgäh we birnäçe hyzmat nokady golaýda ýerleşýär.', 'Ýakyn ýerleri kartadan görüp bilersiňiz.'],
  shops: ['Dükanlar köplenç esasy köçeleriň ugrunda ýerleşýär.', 'Ýakyndaky söwda nokadyna baryp görüň.'],
  transport: ['Awtobus duralgalary esasy ugurlarda ýerleşýär.', 'Duralganyň ýanynda garaşyň.'],
  general: ['Şäherde gezelenç etmegiňiz şowly bolsun!', 'Sag boluň, günüňiz gowy geçsin.']
});

export class NPCDialogueSystem {
  constructor(root = globalThis.document?.querySelector?.('#game-root')) {
    this.root = root;
    this.panel = null;
    this.currentNPC = null;
  }

  build(npc, topic = 'general') {
    const meta = npc?.userData ?? npc?.metadata ?? npc;
    const type = npc?.npcType ?? meta?.npcType ?? 'pedestrian';
    const options = TOPIC_LABELS;
    const variants = DIALOGUES[type] ?? DIALOGUES.pedestrian;
    const seed = Math.abs(Number(npc?.dialogueSeed ?? meta?.dialogueSeed ?? npc?.index ?? 0)) % variants.length;
    const [greeting, detail] = variants[seed];
    return {
      npcId: npc?.npcId ?? meta?.npcId ?? 'npc-unknown',
      name: npc?.displayName ?? meta?.displayName ?? 'Şäher ýaşaýjysy',
      role: npc?.roleLabel ?? meta?.roleLabel ?? 'Pyýada',
      greeting,
      text: topic === 'greeting' ? greeting : detail,
      topic,
      options: Object.keys(options).map((key) => ({
        id: key, label: options[key],
        reply: (TOPIC_REPLIES[key] ?? TOPIC_REPLIES.general)[seed % (TOPIC_REPLIES[key] ?? TOPIC_REPLIES.general).length]
      }))
    };
  }

  open(npc, topic = 'general', onClose = () => {}) {
    if (!this.root || !globalThis.document) return false;
    this.close();
    const data = this.build(npc, topic);
    const panel = document.createElement('section');
    panel.className = 'npc-dialogue-panel';
    panel.setAttribute('role', 'dialog');
    panel.setAttribute('aria-modal', 'true');
    const header = document.createElement('header');
    const avatar = document.createElement('div');
    avatar.className = 'npc-dialogue-avatar';
    avatar.textContent = data.name.slice(0, 1).toLocaleUpperCase();
    const identity = document.createElement('div');
    const name = document.createElement('strong');
    name.textContent = data.name;
    const role = document.createElement('small');
    role.textContent = data.role;
    identity.append(name, role);
    const close = document.createElement('button');
    close.type = 'button'; close.textContent = 'ÝAP';
    close.addEventListener('click', () => { this.close(); onClose(); });
    header.append(avatar, identity, close);
    const text = document.createElement('p');
    text.className = 'npc-dialogue-text';
    text.textContent = data.text;
    const choices = document.createElement('div');
    choices.className = 'npc-dialogue-options';
    for (const option of data.options) {
      const button = document.createElement('button');
      button.type = 'button'; button.textContent = option.label;
      button.addEventListener('click', () => {
        text.textContent = option.reply;
        for (const item of choices.querySelectorAll('button')) item.disabled = item === button;
      });
      choices.append(button);
    }
    panel.append(header, text, choices);
    this.root.append(panel);
    this.panel = panel;
    this.currentNPC = npc;
    return data;
  }

  close() {
    this.panel?.remove();
    this.panel = null;
    this.currentNPC = null;
  }
}

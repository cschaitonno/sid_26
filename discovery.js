const STORAGE_KEY = 'sid26_discovery_progress_v1';

const discoveries = [
  {
    id: 'nietzsche',
    thinker: 'Friedrich Nietzsche',
    field: 'Values & self-overcoming',
    title: 'Who decided what is valuable?',
    teaser: 'A challenge to inherited moral certainty.',
    reveal: 'Nietzsche asks us to examine where our values come from instead of accepting them simply because they are familiar. His work explores how people create meaning and how they might overcome values that no longer serve life.'
  },
  {
    id: 'camus',
    thinker: 'Albert Camus',
    field: 'Absurdism',
    title: 'The world does not owe us an explanation.',
    teaser: 'What happens when our need for meaning meets an indifferent universe?',
    reveal: 'Camus describes the absurd as the clash between the human desire for clarity and a world that offers no final answer. His response is not passive despair, but lucid rebellion: live fully without pretending that uncertainty has disappeared.'
  },
  {
    id: 'sartre',
    thinker: 'Jean-Paul Sartre',
    field: 'Existentialism',
    title: 'Freedom comes with responsibility.',
    teaser: 'Choice is not always comfortable.',
    reveal: 'Sartre argues that people shape themselves through choices. We cannot control every condition we inherit, but our responses still matter. Freedom therefore brings responsibility rather than a guarantee of comfort.'
  },
  {
    id: 'osho',
    thinker: 'Osho',
    field: 'Awareness & meditation',
    title: 'Can you observe a thought without obeying it?',
    teaser: 'A small experiment in awareness.',
    reveal: 'Osho often returned to awareness, meditation, and observing the mind. Try noticing a thought as it appears, without immediately treating it as a command or a fact. The point is to create a little space between impulse and action.'
  },
  {
    id: 'buddha',
    thinker: 'The Buddha',
    field: 'Impermanence',
    title: 'Nothing stays exactly as it is.',
    teaser: 'A way to examine attachment and change.',
    reveal: 'The teaching of impermanence invites us to look closely at how experiences, feelings, and conditions change. Seeing change clearly can soften the urge to hold every pleasant thing still or treat every difficult moment as permanent.'
  },
  {
    id: 'epicurus',
    thinker: 'Epicurus',
    field: 'Happiness & desire',
    title: 'More is not always better.',
    teaser: 'A philosophy of simpler pleasures.',
    reveal: 'Epicurus connects a good life with freedom from unnecessary fear and disturbance. He distinguishes natural, necessary desires from desires that keep expanding and making us restless. Friendship, reflection, and simple pleasures matter more than endless acquisition.'
  },
  {
    id: 'russell',
    thinker: 'Bertrand Russell',
    field: 'Skepticism & reason',
    title: 'Doubt can be an intellectual virtue.',
    teaser: 'Confidence is not the same as evidence.',
    reveal: 'Russell defended clear reasoning and intellectual honesty. A useful habit is to match the strength of a belief to the strength of the evidence, remain open to correction, and resist certainty that has not been earned.'
  },
  {
    id: 'beauvoir',
    thinker: 'Simone de Beauvoir',
    field: 'Freedom & ethics',
    title: 'Our freedom exists among other people.',
    teaser: 'Independence does not mean ignoring others.',
    reveal: 'De Beauvoir explores how freedom is shaped by real social conditions. Our choices matter, but so do the conditions that limit other people. A serious ethics of freedom must consider both our own possibilities and the freedom of others.'
  },
  {
    id: 'antinatalism',
    thinker: 'A question in ethics',
    field: 'Antinatalism',
    title: 'Is creating a life always a gift?',
    teaser: 'An ethical question about birth, consent, and suffering.',
    reveal: 'Antinatalism questions whether bringing someone into existence can be morally justified, especially because no future person can consent to being born and life includes the possibility of serious suffering. There are important objections too, including arguments about the value people find in living. The question deserves careful examination, not slogans.'
  },
  {
    id: 'agnosticism',
    thinker: 'A question in epistemology',
    field: 'Agnosticism',
    title: 'What should we do when we do not know?',
    teaser: 'The difference between uncertainty and indifference.',
    reveal: 'Agnosticism is often about the limits of what can be known or justified. Not claiming certainty is not the same as refusing to think. It can be a disciplined position: investigate the arguments, admit what remains unresolved, and avoid pretending that a question is settled.'
  }
];

function loadProgress() {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]');
    return new Set(Array.isArray(saved) ? saved.filter(id => discoveries.some(item => item.id === id)) : []);
  } catch {
    return new Set();
  }
}

function initDiscoveryCollection() {
  const grid = document.getElementById('discovery-grid');
  const count = document.getElementById('discovery-count');
  const bar = document.getElementById('discovery-progress-fill');
  const reset = document.getElementById('discovery-reset');
  if (!grid || !count || !bar) return;

  const found = loadProgress();
  const expanded = new Set();

  function save() {
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify([...found])); } catch {}
  }

  function updateProgress() {
    count.textContent = found.size + ' of ' + discoveries.length + ' discovered';
    bar.style.width = (found.size / discoveries.length * 100) + '%';
    bar.parentElement.setAttribute('aria-valuenow', String(found.size));
    bar.parentElement.setAttribute('aria-valuemax', String(discoveries.length));
  }

  function render() {
    grid.replaceChildren();
    discoveries.forEach((item, index) => {
      const isFound = found.has(item.id);
      const card = document.createElement('button');
      card.type = 'button';
      card.className = 'discovery-card' + (isFound ? ' is-found' : '') + (expanded.has(item.id) ? ' is-expanded' : '');
      card.dataset.discovery = item.id;
      card.setAttribute('aria-expanded', String(isFound));
      card.innerHTML = '<span class="discovery-card-top"><span class="discovery-index">0' + (index + 1) + '</span><span class="discovery-state">' + (isFound ? 'DISCOVERED' : 'HIDDEN') + '</span></span>';
      const field = document.createElement('span');
      field.className = 'discovery-field';
      field.textContent = item.field;
      const title = document.createElement('strong');
      title.className = 'discovery-title';
      title.textContent = isFound ? item.title : 'A thought is waiting to be found';
      const teaser = document.createElement('span');
      teaser.className = 'discovery-teaser';
      teaser.textContent = isFound ? item.teaser : 'Tap to uncover this discovery';
      const reveal = document.createElement('span');
      reveal.className = 'discovery-reveal';
      reveal.textContent = isFound ? item.reveal : '✳';
      const author = document.createElement('span');
      author.className = 'discovery-author';
      author.textContent = isFound ? item.thinker : 'Undiscovered idea';
      card.append(field, title, teaser, reveal, author);
      card.addEventListener('click', () => {
        if (!found.has(item.id)) {
          found.add(item.id);
          expanded.add(item.id);
          save();
          render();
          updateProgress();
          grid.querySelector('[data-discovery="' + item.id + '"]')?.focus();
        } else {
          if (expanded.has(item.id)) expanded.delete(item.id);
          else expanded.add(item.id);
          render();
          grid.querySelector('[data-discovery="' + item.id + '"]')?.focus();
        }
      });
      grid.append(card);
    });
    updateProgress();
  }

  reset?.addEventListener('click', () => {
    found.clear();
    expanded.clear();
    save();
    render();
  });

  render();
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', initDiscoveryCollection, { once: true });
} else {
  initDiscoveryCollection();
}

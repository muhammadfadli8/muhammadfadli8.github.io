const menuButton = document.querySelector('.menu-toggle');
const nav = document.querySelector('.nav');
menuButton.addEventListener('click', () => {
  const open = nav.classList.toggle('open');
  menuButton.setAttribute('aria-expanded', String(open));
});
nav.querySelectorAll('a').forEach(link => link.addEventListener('click', () => {
  nav.classList.remove('open');
  menuButton.setAttribute('aria-expanded', 'false');
}));

const observer = new IntersectionObserver(entries => {
  entries.forEach(entry => {
    if (entry.isIntersecting) entry.target.classList.add('visible');
  });
}, { threshold: 0.12 });
document.querySelectorAll('.reveal').forEach(element => observer.observe(element));

const projectTrack = document.querySelector('#project-grid');
const projectDialog = document.querySelector('#project-dialog');
const projectDialogBody = projectDialog.querySelector('.project-dialog-body');
const projectDialogTitle = projectDialog.querySelector('#project-dialog-title');
const projectDialogClose = projectDialog.querySelector('.project-dialog-close');
const projectScrollButtons = document.querySelectorAll('[data-project-direction]');
let projectTrigger = null;

function updateProjectScrollButtons() {
  const maxScroll = projectTrack.scrollWidth - projectTrack.clientWidth;
  projectScrollButtons.forEach(button => {
    const direction = Number(button.dataset.projectDirection);
    button.disabled = direction < 0
      ? projectTrack.scrollLeft <= 1
      : projectTrack.scrollLeft >= maxScroll - 1;
  });
}

projectScrollButtons.forEach(button => button.addEventListener('click', () => {
  const card = projectTrack.querySelector('.project-card');
  const gap = parseFloat(getComputedStyle(projectTrack).gap) || 0;
  const distance = card ? card.getBoundingClientRect().width + gap : projectTrack.clientWidth;
  projectTrack.scrollBy({
    left: Number(button.dataset.projectDirection) * distance,
    behavior: 'smooth'
  });
}));
projectTrack.addEventListener('scroll', updateProjectScrollButtons, { passive: true });
window.addEventListener('resize', updateProjectScrollButtons);
updateProjectScrollButtons();

const journeyStage = document.querySelector('.journey-stage');
const journeyEntries = Array.from(journeyStage.querySelectorAll('.journey-entry'));
const journeyButtons = document.querySelectorAll('[data-journey-direction]');
const journeyProgress = document.querySelector('.journey-progress span');
let currentJourneyIndex = 0;

function updateJourney(index) {
  currentJourneyIndex = index;
  journeyEntries.forEach((entry, entryIndex) => {
    entry.hidden = entryIndex !== currentJourneyIndex;
  });
  journeyButtons.forEach(button => {
    const targetIndex = currentJourneyIndex + Number(button.dataset.journeyDirection);
    button.disabled = targetIndex < 0 || targetIndex >= journeyEntries.length;
  });
  journeyEntries.forEach((entry, entryIndex) => {
    entry.querySelectorAll('.journey-dot').forEach((dot, dotIndex) => {
      dot.classList.toggle('active', dotIndex === currentJourneyIndex);
    });
  });
  journeyProgress.style.width = `${((currentJourneyIndex + 1) / journeyEntries.length) * 100}%`;
}

journeyButtons.forEach(button => button.addEventListener('click', () => {
  updateJourney(currentJourneyIndex + Number(button.dataset.journeyDirection));
}));
updateJourney(currentJourneyIndex);

projectTrack.addEventListener('click', event => {
  if (!(event.target instanceof Element)) return;
  const card = event.target.closest('.project-card');
  if (!card) return;

  const details = card.cloneNode(true);
  details.classList.remove('reveal', 'visible');
  details.querySelector('.project-open').remove();
  projectTrigger = card.querySelector('.project-open');
  projectDialogTitle.textContent = card.querySelector('h3').textContent;
  projectDialogBody.replaceChildren(details);
  projectDialog.showModal();
  projectDialogClose.focus();
});
projectDialogClose.addEventListener('click', () => projectDialog.close());
projectDialog.addEventListener('click', event => {
  if (event.target === projectDialog) projectDialog.close();
});
document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && projectDialog.open) projectDialog.close();
});
projectDialog.addEventListener('close', () => {
  if (projectTrigger) projectTrigger.focus();
  projectDialogBody.replaceChildren();
  projectTrigger = null;
});

const glow = document.querySelector('.cursor-glow');
window.addEventListener('pointermove', event => {
  glow.style.left = `${event.clientX}px`;
  glow.style.top = `${event.clientY}px`;
});

const backTop = document.querySelector('.back-top');
window.addEventListener('scroll', () => backTop.classList.toggle('visible', window.scrollY > 700));
backTop.addEventListener('click', () => window.scrollTo({ top: 0, behavior: 'smooth' }));

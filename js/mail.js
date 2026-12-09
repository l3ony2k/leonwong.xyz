// The email link in the letter card gets its real mailto: address only when
// someone points at it, focuses it or taps it, so scrapers reading the page
// don't find a whole address. data-mail holds "user host".
export function revealMail(root) {
  const reveal = (e) => {
    const a = e.target.closest?.('a[data-mail]');
    if (!a || a.href.startsWith('mailto:')) return;
    const [user, host] = a.dataset.mail.split(' ');
    a.href = `mailto:${user}@${host}`;
  };
  for (const type of ['pointerover', 'focusin', 'pointerdown']) root.addEventListener(type, reveal);
}

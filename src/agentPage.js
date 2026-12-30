// Renders content.js as plain HTML for /agent/ at build time, so it reads without JavaScript.

const esc = (s) => s.replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c])
const link = (url) => `<a href="${esc(url)}">${esc(url)}</a>`
const list = (items) => `<ul>${items.map((i) => `<li>${i}</li>`).join('')}</ul>`
const section = (title, body) => `<section><h2>${title}</h2>${body}</section>`
const role = (r) => `<h3>${esc(r.role)}</h3><p>${esc(r.org)}. ${esc(r.when)}.</p>${list(r.points.map(esc))}`

export function renderAgentPage({ person, projects, moreProjects, openSource, experience, leadership, recognition, skills, education }) {
  const origin = `https://${person.site}`
  return [
    `<h1>${esc(person.name.join(' '))}</h1><p>${esc(person.summary)}</p>`,
    section(
      'Contact',
      list([
        `Email: <a href="mailto:${esc(person.email)}">${esc(person.email)}</a>`,
        `Location: ${esc(person.location)}`,
        `Website: ${link(`${origin}/`)}`,
        `GitHub: ${link(person.links.github)}`,
        `LinkedIn: ${link(person.links.linkedin)}`,
        `LeetCode: ${link(person.links.leetcode)}`,
        `Resume (PDF): ${link(origin + person.resume)}`,
      ]),
    ),
    section('Experience', `<p>${esc(person.seeking)}.</p>` + experience.map(role).join('')),
    section(
      'Projects',
      projects
        .map(
          (p) =>
            `<h3>${esc(p.name)}: ${esc(p.subtitle)}</h3>` +
            list([
              `Highlight: ${esc(p.headline)}`,
              `Result: ${esc(p.result)}`,
              ...p.points.map(esc),
              `Stack: ${esc(p.stack.join(', '))}`,
              `Code: ${link(p.repo)}`,
            ]),
        )
        .join(''),
    ),
    section(
      'More builds',
      moreProjects
        .map(
          (p) =>
            `<h3>${esc(p.name)}: ${esc(p.subtitle)}</h3>` +
            list([`Result: ${esc(p.result)}`, `Stack: ${esc(p.stack.join(', '))}`, `Code: ${link(p.repo)}`]),
        )
        .join(''),
    ),
    section(
      'Open source',
      list(openSource.map((o) => `${esc(o.repo)} pull request ${esc(String(o.number))}: ${esc(o.what)} ${link(o.url)}`)),
    ),
    section('Skills', list(skills.map((s) => `${esc(s.group)}: ${esc(s.items.join(', '))}`))),
    section(
      'Education',
      `<h3>${esc(education.degree)}</h3><p>${esc(education.school)}. ${esc(education.when)}.</p><p>Coursework: ${esc(education.coursework)}.</p>`,
    ),
    section('Leadership', leadership.map(role).join('')),
    section(
      'Awards and hackathons',
      list(recognition.map((r) => `${esc(r.place)}, ${esc(r.title)} (${esc(r.org)}, ${esc(r.when)}): ${esc(r.note)}`)),
    ),
  ].join('\n')
}

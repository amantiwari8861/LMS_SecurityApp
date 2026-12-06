const byId = id => document.getElementById(id);
const select = byId("scenario");
const diagram = byId("diagram");
const play = byId("play");
let step = 0;
let timer;
let motion;

function svgNode(tag, attributes, parent, label) {
  const node = document.createElementNS("http://www.w3.org/2000/svg", tag);
  for (const [key, value] of Object.entries(attributes)) node.setAttribute(key, value);
  if (label !== undefined) node.textContent = label;
  parent.append(node);
  return node;
}

function stop() {
  clearTimeout(timer);
  timer = undefined;
  motion?.pause();
  play.textContent = step === exchanges().length - 1 ? "Replay" : "Play";
}

function exchanges() {
  return flows[select.selectedIndex][2];
}

function render() {
  motion?.cancel();
  const [name, description, rows] = flows[select.selectedIndex];
  const actors = [...new Set(rows.flatMap(([from, to]) => [from, to]))];
  const gap = 195;
  const width = actors.length * gap;
  const height = 58 + rows.length * 44;
  const x = actor => gap * (actors.indexOf(actor) + 0.5);
  byId("title").textContent = name;
  byId("summary").textContent = description;
  diagram.replaceChildren();
  diagram.setAttribute("viewBox", `0 0 ${width} ${height}`);
  diagram.style.maxHeight = height + "px";
  actors.forEach(actor => {
    const cx = x(actor);
    svgNode("text", {x:cx,y:27,class:"actor","text-anchor":"middle"}, diagram, actor);
    svgNode("line", {x1:cx,x2:cx,y1:38,y2:height-9,class:"lane"}, diagram);
  });
  rows.forEach(([from,to,label], i) => {
    const a = x(from), b = x(to), y = 75 + i * 44;
    const dir = Math.sign(b-a);
    const group = svgNode("g", {class:i === step ? "active" : ""}, diagram);
    svgNode("path", {d:`M ${a} ${y} H ${b} m ${-8*dir} -5 l ${8*dir} 5 l ${-8*dir} 5`,fill:"none",class:"arrow"}, group);
    svgNode("text", {x:(a+b)/2,y:y-8,class:"caption","text-anchor":"middle"},group,label);
    if (i === step) {
      const packet = svgNode("circle",{cx:b,cy:y,r:5,class:"packet"},group);
      if (!matchMedia("(prefers-reduced-motion: reduce)").matches) {
        motion = packet.animate([{transform:`translateX(${a-b}px)`},{transform:"translateX(0)"}],{duration:800,easing:"ease-in-out"});
      }
    }
  });
  const [from,to,label,detail] = rows[step];
  byId("position").textContent = `Step ${step+1} of ${rows.length}`;
  byId("current").textContent = `${from} → ${to} · ${label}`;
  byId("detail").textContent = detail;
  byId("prev").disabled = step === 0;
  byId("next").disabled = step === rows.length-1;
  play.textContent = timer !== undefined ? "Pause" : step === rows.length-1 ? "Replay" : "Play";
}

function advance() {
  step++;
  if (step === exchanges().length-1) stop();
  else timer = setTimeout(advance, 2800);
  render();
}

flows.forEach(([name]) => select.add(new Option(name)));
select.onchange = () => { stop(); step = 0; render(); };
byId("prev").onclick = () => { stop(); step--; render(); };
byId("next").onclick = () => { stop(); step++; render(); };
play.onclick = () => {
  if (timer !== undefined) return stop();
  if (step === exchanges().length-1) step = 0;
  timer = setTimeout(advance, 2800);
  render();
};
render();

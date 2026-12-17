(() => {
  const guide = document.querySelector('.field-guide');
  if (!guide) return;
  const directory = guide.querySelector('.guide-directory');
  const world = guide.querySelector('.guide-world');
  const pins = guide.querySelector('.guide-pins');
  const person = guide.querySelector('.guide-person');
  const detail = guide.querySelector('.guide-detail');
  const back = guide.querySelector('.guide-back');
  const prompt = guide.querySelector('.guide-prompt');
  const categories = Array.from(directory.children);
  // Coordinates are exhibit locations on an orthographic globe centered at 25°E.
  const positions = [[-30,30],[30,30],[0,0],[-30,-25],[30,-25]];
  const destinations = [
    [[-45,15],[0,30],[30,-10]],
    [[-30,15],[30,15],[0,-25]],
    [[-30,30],[30,0]],
    [[-30,0],[30,-10]],
    [[0,15]]
  ];
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const spin = document.createElement('button');
  spin.type = 'button';
  spin.className = 'guide-spin';
  function setRotation(active) {
    world.classList.toggle('rotating', active);
    spin.textContent = active ? 'Pause globe' : 'Rotate globe';
  }
  spin.onclick = () => setRotation(!world.classList.contains('rotating'));
  reduced.addEventListener('change', () => setRotation(!reduced.matches));
  world.after(spin);
  setRotation(!reduced.matches);
  const route = guide.querySelector('.guide-route');
  const network = guide.querySelector('.guide-network');
  const origin = [0,-40];
  const nodes = [origin, ...positions, ...destinations.flat()];
  const parallels = [...new Set(nodes.map(point => point[1]))];
  const meridians = [...new Set(nodes.map(point => point[0]))];
  let position = origin;
  let frame;

  function project([longitude, latitude]) {
    const radians = Math.PI / 180;
    return [50 + 50*Math.cos(latitude*radians)*Math.sin(longitude*radians),
            50 - 50*Math.sin(latitude*radians)];
  }

  function samples(start, end) {
    const count = Math.max(1, Math.ceil(Math.hypot(end[0]-start[0], end[1]-start[1])));
    return Array.from({length:count+1}, (_, i) =>
      start.map((v, axis) => v + (end[axis]-v)*i/count));
  }

  function pathData(points) {
    return points.map((p,i) => (i ? 'L' : 'M') + project(p).join(',')).join(' ');
  }

  function gridLine(start, end) {
    const path = document.createElementNS('http://www.w3.org/2000/svg', 'path');
    path.setAttribute('d', pathData(samples(start,end)));
    network.append(path);
  }
  parallels.forEach(lat => gridLine([-89,lat],[89,lat]));
  meridians.forEach(lon => gridLine([lon,-88],[lon,88]));

  function place(point) {
    position = point;
    const [x,y] = project(point);
    person.style.left = x + '%';
    person.style.top = y + '%';
  }

  function walk(target, arrive) {
    cancelAnimationFrame(frame);
    person.classList.remove("guide-bowing");
    // When redirected between intersections, continue on the current grid line.
    const onParallel = parallels.some(lat => Math.abs(lat-position[1]) < .00001);
    const corner = onParallel ? [target[0],position[1]] : [position[0],target[1]];
    const points = [...samples(position,corner), ...samples(corner,target).slice(1)];
    route.setAttribute('d', pathData(points));
    const length = route.getTotalLength();
    const duration = Math.max(350, length*world.clientWidth*.09);
    const began = performance.now();
    person.classList.add('guide-moving');
    function step(now) {
      const t = reduced.matches ? 1 : Math.min(1,(now-began)/duration);
      if (t < 1) {
        const p = route.getPointAtLength(t*length);
        const lat = Math.asin((50-p.y)/50);
        const lon = Math.asin(Math.max(-1,Math.min(1,(p.x-50)/(50*Math.cos(lat)))));
        const ahead = route.getPointAtLength(Math.min(length,t*length+0.2));
        const dx = ahead.x-p.x;
        const dy = ahead.y-p.y;
        const vertical = Math.abs(dy) > Math.abs(dx);
        person.dataset.direction = vertical ? (dy < 0 ? 'back' : 'front') : 'side';
        person.style.setProperty('--facing', !vertical && dx < 0 ? -1 : 1);
        place([lon*180/Math.PI,lat*180/Math.PI]);
        frame = requestAnimationFrame(step);
      } else {
        place(target);
        person.classList.remove('guide-moving');
        arrive();
      }
    }
    step(began);
  }

  function bowOnArrival(label, complete) {
    if (reduced.matches) return complete();
    detail.textContent = 'Arrived at ' + label + '.';
    const began = performance.now();
    person.classList.add('guide-bowing');
    function salute(now) {
      const t = Math.min(1,(now-began)/1100);
      const pose = Math.round(3*Math.sin(Math.PI*t)**2);
      person.style.setProperty('--bow-position', (pose*100/3) + '%');
      if (t < 1 && !reduced.matches) frame = requestAnimationFrame(salute);
      else {
        person.classList.remove('guide-bowing');
        complete();
      }
    }
    frame = requestAnimationFrame(salute);
  }

  function pin(label, coordinates, arrive, image) {
    const button = document.createElement('button');
    button.type = 'button';
    button.textContent = label;
    if (image) {
      const thumbnail = document.createElement('img');
      thumbnail.alt = '';
      thumbnail.src = '../assets/images/' + image;
      button.prepend(thumbnail);
    }
    const point = project(coordinates);
    button.style.left = point[0] + '%';
    button.style.top = point[1] + '%';
    button.onclick = () => {
      detail.textContent = 'Walking to ' + label + '…';
      walk(coordinates, () => bowOnArrival(label, arrive));
    };
    pins.append(button);
  }

  function showProjects(category) {
    pins.replaceChildren();
    const title = category.firstElementChild.textContent;
    prompt.textContent = title + ' · Choose a project.';
    detail.textContent = '';
    back.hidden = false;
    category.querySelectorAll('li a').forEach((link, index) => {
      pin(link.textContent, destinations[categories.indexOf(category)][index], () => {
        window.location.assign(link.href);
      }, link.dataset.image);
    });
    pins.firstElementChild.focus({preventScroll:true});
  }

  function showCategories() {
    cancelAnimationFrame(frame);
    person.classList.remove("guide-bowing");
    person.classList.remove('guide-moving');
    pins.replaceChildren();
    back.hidden = true;
    detail.textContent = '';
    prompt.textContent = 'Choose a category on the globe. Then choose a project to walk to it.';
    categories.forEach((category, index) => {
      const name = category.firstElementChild.textContent;
      pin(name, positions[index], () => showProjects(category));
      const button = pins.lastElementChild;
      button.classList.add('category-pin');
      button.style.setProperty('--delay', index * 110 + 'ms');
      button.setAttribute('aria-label', name);
      const label = document.createElement('span');
      label.textContent = name;
      button.replaceChildren(label);
    });
  }

  back.onclick = () => {
    showCategories();
    pins.firstElementChild.focus({preventScroll:true});
  };
  showCategories();
  place(position);
  directory.hidden = true;
  world.hidden = false;
})();

let activeFilter = "all";
let markers = [];

const map = L.map("map", {
  zoomControl: false,
  scrollWheelZoom: false
}).setView([33.0415, -117.2905], 13);

L.control.zoom({ position: "bottomright" }).addTo(map);

L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
  attribution: "© OpenStreetMap"
}).addTo(map);

function filteredStories() {
  return stories.filter(story => {
    const categoryMatch = activeFilter === "all" || story.category === activeFilter;
    return categoryMatch;
  });
}

function clearMarkers() {
  markers.forEach(marker => map.removeLayer(marker));
  markers = [];
}

function renderMarkers() {
  clearMarkers();

  filteredStories().forEach(story => {
    const marker = L.circleMarker(story.coords, {
      radius: 12,
      color: story.color,
      weight: 2,
      fillColor: story.color,
      fillOpacity: 0.88,
      className: "memory-marker"
    }).addTo(map);

    marker.bindTooltip(story.title, {
      direction: "top",
      offset: [0, -10],
      opacity: 0.9
    });

    marker.on("click", () => setStory(story));
    markers.push(marker);
  });
}

function setStory(story) {
  const panel = document.getElementById("storyPanel");
  panel.classList.add("switching");

  setTimeout(() => {
    document.getElementById("storyCategory").textContent = story.category;
    document.getElementById("storyTitle").textContent = story.title;
    document.getElementById("storyLocation").textContent = story.location + " · " + story.year;
    document.getElementById("storyText").textContent = "“" + story.text + "”";

    const photo = document.getElementById("storyPhoto");
    photo.style.setProperty("--photo-url", `url("${story.image}")`);

    const tags = document.getElementById("storyTags");
    tags.innerHTML = "";
    story.tags.forEach(tag => {
      const item = document.createElement("span");
      item.className = "tag";
      item.textContent = tag;
      tags.appendChild(item);
    });

    const related = document.getElementById("relatedStories");
    related.innerHTML = "";
    story.related.forEach(title => {
      const item = document.createElement("li");
      item.textContent = title;
      related.appendChild(item);
    });

    panel.classList.remove("switching");
  }, 140);
}

function renderFeatured() {
  const grid = document.getElementById("featuredGrid");
  grid.innerHTML = "";

  stories.slice(0, 6).forEach(story => {
    const card = document.createElement("article");
    card.className = "feature-card";
    card.innerHTML = `
      <div class="feature-image" style="--photo-url:url('${story.image}')"></div>
      <div class="feature-body">
        <p class="eyebrow">${story.category}</p>
        <h3>${story.title}</h3>
        <p>${story.text.slice(0, 118)}...</p>
      </div>
    `;
    card.addEventListener("click", () => {
      setStory(story);
      document.getElementById("explore").scrollIntoView({ behavior: "smooth" });
    });
    grid.appendChild(card);
  });
}

document.querySelectorAll(".filter").forEach(button => {
  button.addEventListener("click", () => {
    document.querySelectorAll(".filter").forEach(b => b.classList.remove("active"));
    button.classList.add("active");
    activeFilter = button.dataset.filter;
    renderMarkers();

    const first = filteredStories()[0];
    if (first) setStory(first);
  });
});


const playButton = document.getElementById("playButton");
const waveform = document.getElementById("waveform");

playButton.addEventListener("click", () => {
  waveform.classList.toggle("playing");
  playButton.textContent = waveform.classList.contains("playing") ? "Ⅱ" : "▶";
});

renderMarkers();
renderFeatured();
setStory(stories[0]);

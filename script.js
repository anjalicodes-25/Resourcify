
// ==========================================
// CAMPUSLOOP AI - PROJECT PLANNER
// ==========================================

async function generatePlan() {
    const problem = document
        .getElementById("problemInput")
        .value.trim();

    const button = document.getElementById("generateBtn");
    const error = document.getElementById("error");

    error.textContent = "";

    if (!problem) {
        error.textContent = "Please describe your project first.";
        return;
    }

    button.disabled = true;
    button.textContent = "Generating...";

    try {
        const response = await fetch("/api/plan", {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({ problem })
        });

        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.error || "Something went wrong.");
        }

        displayResults(data);

    } catch (err) {
        error.textContent =
            "Cannot connect to the backend. Please start your Node.js server.";

        console.error(err);

    } finally {
        button.disabled = false;
        button.textContent = "✨ Generate My Project Plan →";
    }
}


// ==========================================
// DISPLAY AI RESULTS
// ==========================================

function escapeHTML(value) {
    return String(value ?? "").replace(/[&<>"']/g, char => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#39;"
    }[char]));
}


function displayResults(data) {
    document.getElementById("results").hidden = false;

    document.getElementById("projectTitle").textContent =
        data.projectTitle || "Your Project";

    document.getElementById("summary").textContent =
        data.summary || "";

    // DISPLAY REQUIRED MATERIALS
    const materials = document.getElementById("materials");
    materials.innerHTML = "";

    const requiredMaterials = data.materials || [];

    requiredMaterials.forEach(item => {
        const card = document.createElement("div");
        card.className = "material-card";

        card.innerHTML = `
            <h3>${escapeHTML(item.name)}</h3>
            <p><b>Quantity:</b> ${escapeHTML(item.quantity)}</p>
            <p><b>Purpose:</b> ${escapeHTML(item.purpose)}</p>
            <p><b>Alternatives:</b>
            ${escapeHTML((item.alternatives || []).join(", ") || "None suggested")}
            </p>
        `;

        materials.appendChild(card);
    });

    // SMART MARKETPLACE RESOURCE MATCHING
    const matches = document.getElementById("matches");
    matches.innerHTML = "";

    const marketplaceCards = [
        ...document.querySelectorAll("#marketplaceGrid .resource-card")
    ];

    const availableResources = marketplaceCards.map(card => ({
        name: card.dataset.name || "",
        category: card.dataset.category || "",
        description: card.querySelector("p")?.textContent || ""
    }));

    let matchedCount = 0;

    requiredMaterials.forEach(item => {
        const keywords = [
            item.name || "",
            ...(item.alternatives || [])
        ].join(" ").toLowerCase().split(/[\s,]+/).filter(word => word.length > 2);

        const matchedResources = availableResources.filter(resource => {
            const resourceText =
                `${resource.name} ${resource.category} ${resource.description}`
                .toLowerCase();

            return keywords.some(keyword => resourceText.includes(keyword));
        });

        matchedResources.forEach(resource => {
            const card = document.createElement("div");
            card.className = "match-card";

            const heading = document.createElement("h3");
            heading.textContent = resource.name;

            const category = document.createElement("p");
            category.textContent = "Category: " + resource.category;

            const description = document.createElement("p");
            description.textContent = resource.description;

            const label = document.createElement("span");
            label.textContent = "Potential Match";

            card.append(heading, category, description, label);
            matches.appendChild(card);

            matchedCount++;
        });
    });

    if (matchedCount === 0) {
        const message = document.createElement("p");
        message.textContent =
            "No close marketplace matches found yet. Try adding more resources or checking the alternatives in your project plan.";

        matches.appendChild(message);
    }

    // DISPLAY SAFETY NOTES
    const safety = document.getElementById("safetyNotes");
    safety.innerHTML = "";

    (data.safetyNotes || []).forEach(note => {
        const li = document.createElement("li");
        li.textContent = note;
        safety.appendChild(li);
    });

    document.getElementById("results").scrollIntoView({
        behavior: "smooth"
    });
}



// ==========================================
// MARKETPLACE SEARCH AND FILTER
// ==========================================

const resourceSearch = document.getElementById("resourceSearch");
const categoryFilter = document.getElementById("categoryFilter");
const marketplaceGrid = document.getElementById("marketplaceGrid");
const noResources = document.getElementById("noResources");


function filterResources() {
    if (!marketplaceGrid) return;

    const searchText = resourceSearch.value.toLowerCase().trim();
    const selectedCategory = categoryFilter.value;

    const cards = marketplaceGrid.querySelectorAll(".resource-card");
    let visibleCount = 0;

    cards.forEach(card => {
        const name = card.dataset.name || "";
        const category = card.dataset.category || "";
        const description =
            card.querySelector("p")?.textContent.toLowerCase() || "";

        const matchesSearch =
            name.includes(searchText) ||
            category.includes(searchText) ||
            description.includes(searchText);

        const matchesCategory =
            selectedCategory === "all" ||
            selectedCategory === category;

        const visible = matchesSearch && matchesCategory;

        card.hidden = !visible;

        if (visible) visibleCount++;
    });

    noResources.hidden = visibleCount !== 0;
}


resourceSearch.addEventListener("input", filterResources);
categoryFilter.addEventListener("change", filterResources);


// ==========================================
// LIST A RESOURCE
// ==========================================

const listResourceBtn = document.getElementById("listResourceBtn");
const resourceForm = document.getElementById("resourceForm");
const cancelResourceBtn = document.getElementById("cancelResourceBtn");

listResourceBtn.addEventListener("click", () => {
    resourceForm.hidden = !resourceForm.hidden;

    if (!resourceForm.hidden) {
        resourceForm.scrollIntoView({ behavior: "smooth" });
    }
});

cancelResourceBtn.addEventListener("click", () => {
    resourceForm.hidden = true;
    resourceForm.reset();
});

resourceForm.addEventListener("submit", function (event) {
    event.preventDefault();

    const name = document.getElementById("resourceName").value.trim();
    const category = document.getElementById("resourceCategory").value;
    const description = document.getElementById("resourceDescription").value.trim();
    const message = document.getElementById("resourceMessage");

    if (!name || !category || !description) {
        message.textContent = "Please complete all fields.";
        return;
    }

    const icons = {
        electronics: "💻",
        tools: "🔧",
        books: "📚"
    };

    const card = document.createElement("article");
    card.className = "resource-card";
    card.dataset.category = category;
    card.dataset.name = name.toLowerCase();

    const icon = document.createElement("div");
    icon.className = "resource-icon";
    icon.textContent = icons[category] || "📦";

    const categoryLabel = document.createElement("span");
    categoryLabel.className = "resource-category";
    categoryLabel.textContent = category;

    const title = document.createElement("h3");
    title.textContent = name;

    const detail = document.createElement("p");
    detail.textContent = description;

    const status = document.createElement("span");
    status.className = "resource-status";
    status.textContent = "Local demo listing";

    const viewButton = document.createElement("button");
    viewButton.className = "resource-details-btn";
    viewButton.textContent = "View Details →";
    viewButton.addEventListener("click", () => {
        alert("Resource: " + name + "\n\nDescription: " + description +
            "\n\nThis is a local demo listing, not a live borrowing offer.");
    });

    card.append(icon, categoryLabel, title, detail, status, viewButton);

   
marketplaceGrid.prepend(card);

resourceSearch.value = "";
categoryFilter.value = "all";

resourceForm.reset();
resourceForm.hidden = true;

filterResources();

document.getElementById("marketplace").scrollIntoView({
    behavior: "smooth"
});
});


// ==========================================
// VIEW RESOURCE DETAILS
// ==========================================

document.querySelectorAll(".resource-details-btn").forEach(button => {
    button.addEventListener("click", () => {
        const name = button.dataset.name;
        const description = button.dataset.description;

        alert(
            "Resource: " + name +
            "\n\nDescription: " + description +
            "\n\nThis is an example listing. Borrow requests will be added in a future version."
        );
    });
});


// ==========================================
// INITIALIZE MARKETPLACE
// ==========================================

filterResources();

console.log("CampusLoop AI marketplace interactions loaded!");
// BORROW & RETURN TRACKER

function updateBorrowingCounts() {
    const rows = document.querySelectorAll(".tracker-row");

    let active = 0;
    let pending = 0;
    let returned = 0;

    rows.forEach(row => {
        const status = row.querySelector(".status-badge");

        if (status.classList.contains("approved")) active++;
        else if (status.classList.contains("pending")) pending++;
        else if (status.classList.contains("returned")) returned++;
    });

    document.getElementById("activeCount").textContent = active;
    document.getElementById("pendingCount").textContent = pending;
    document.getElementById("returnedCount").textContent = returned;
}

document.querySelectorAll(".return-btn").forEach(button => {
    button.addEventListener("click", function () {
        const row = this.closest(".tracker-row");
        const status = row.querySelector(".status-badge");

        status.textContent = "Returned";
        status.classList.remove("approved");
        status.classList.add("returned");

        this.remove();

        document.getElementById("trackerMessage").textContent =
            "Return marked successfully!";

        updateBorrowingCounts();
    });
});

updateBorrowingCounts();
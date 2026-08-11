const fileInput = document.getElementById('resumeFile');
const fileLabel = document.getElementById('fileLabel');
const domainSelect = document.getElementById('domainSelect');
const customTagInput = document.getElementById('customTagInput');
const chipsWrapper = document.getElementById('chipsWrapper');
const tagInputContainer = document.getElementById('tagInputContainer');

let customTags = [];

// Handle PDF file label display
fileInput.addEventListener('change', (e) => {
    if (e.target.files.length > 0) {
        fileLabel.innerText = e.target.files[0].name;
    }
});

// Focus input when clicking tag container
tagInputContainer.addEventListener('click', () => {
    customTagInput.focus();
});

// Add Tag function
function addTag(text) {
    const trimmed = text.trim().replace(/^["']|["']$/g, '');
    if (trimmed.length > 0 && !customTags.includes(trimmed)) {
        customTags.push(trimmed);
        renderTags();
    }
    customTagInput.value = '';
}

// Remove Tag function
function removeTag(index) {
    customTags.splice(index, 1);
    renderTags();
}

// Render Chip Tags
function renderTags() {
    chipsWrapper.innerHTML = '';
    customTags.forEach((tag, idx) => {
        const chip = document.createElement('div');
        chip.className = 'chip-pill';
        chip.innerHTML = `
            <span>"${tag}"</span>
            <button type="button" class="chip-remove-btn" onclick="removeTag(${idx})">×</button>
        `;
        chipsWrapper.appendChild(chip);
    });
}

// Make removeTag globally accessible
window.removeTag = removeTag;

// Keydown event for adding tags via Enter or Comma
customTagInput.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' || e.key === ',') {
        e.preventDefault();
        addTag(customTagInput.value);
    } else if (e.key === 'Backspace' && customTagInput.value === '' && customTags.length > 0) {
        removeTag(customTags.length - 1);
    }
});

// Handle Form Submission
document.getElementById('uploadForm').addEventListener('submit', async (e) => {
    e.preventDefault();

    const selectedPreset = domainSelect.value;
    const submitBtn = document.getElementById('submitBtn');

    // Add any unsaved text currently in the input field
    if (customTagInput.value.trim().length > 0) {
        addTag(customTagInput.value);
    }

    // Determine target domain string
    let finalDomain = selectedPreset;
    if (customTags.length > 0) {
        finalDomain = selectedPreset 
            ? `${selectedPreset} (Focus Keywords: ${customTags.join(', ')})`
            : customTags.join(', ');
    }

    if (!finalDomain) {
        alert('Please select a domain track or add custom domain keywords.');
        return;
    }

    if (!fileInput.files[0]) {
        alert('Please select a PDF file.');
        return;
    }

    const formData = new FormData();
    formData.append('resume', fileInput.files[0]);
    formData.append('domain', finalDomain);

    document.getElementById('results').classList.add('hidden');
    document.getElementById('loading').classList.remove('hidden');
    submitBtn.disabled = true;

    try {
        const response = await fetch('/api/analyze', {
            method: 'POST',
            body: formData
        });

        const data = await response.json();

        if (!response.ok) {
            alert(data.error || 'Failed to process resume.');
            return;
        }

        renderResults(data);

    } catch (err) {
        console.error(err);
        alert('An error occurred while connecting to the server.');
    } finally {
        document.getElementById('loading').classList.add('hidden');
        submitBtn.disabled = false;
    }
});

function renderResults(data) {
    document.getElementById('results').classList.remove('hidden');

    document.getElementById('scoreDisplay').innerText = `${data.atsScore}%`;
    document.getElementById('domainMatchText').innerText = data.domainMatch;

    const changesList = document.getElementById('changesList');
    changesList.innerHTML = '';
    data.recommendedChanges.forEach(change => {
        const li = document.createElement('li');
        li.innerText = change;
        changesList.appendChild(li);
    });

    const skillsContainer = document.getElementById('missingSkills');
    skillsContainer.innerHTML = '';
    data.missingSkills.forEach(skill => {
        const tag = document.createElement('span');
        tag.className = 'tag-badge';
        tag.innerText = skill;
        skillsContainer.appendChild(tag);
    });

    const projectsContainer = document.getElementById('projectsList');
    projectsContainer.innerHTML = '';
    data.recommendedProjects.forEach(proj => {
        const card = document.createElement('div');
        card.className = 'project-card';
        card.innerHTML = `
            <div>
                <h4>${proj.title}</h4>
                <p>${proj.description}</p>
            </div>
            <span class="skill-pill">Skill: ${proj.targetSkill}</span>
        `;
        projectsContainer.appendChild(card);
    });
}
(function () {
    getRndQuestion = (questionsJson, questionDiv) => () => {
        const checkedCheckboxes = topbarUl.querySelectorAll('input[type="checkbox"]:checked');
        const checkedCats = Array.from(checkedCheckboxes).map(checkbox => checkbox.value);

        while (checkedCats.length > 0) {
            const rndCat = Math.floor(Math.random() * checkedCats.length);
            const selectedCatKey = checkedCats[rndCat];

            const cat = questionsJson[selectedCatKey];
            if (cat.length === 0) { // if cat already empty, delete it from list and continue with next rnd cat
                checkedCats.splice(rndCat, 1);
                continue;
            }

            const rndIndex = Math.floor(Math.random() * cat.length);
            const question = cat[rndIndex];

            questionDiv.innerHTML = `${question}<hr>${selectedCatKey}`;
            cat.splice(rndIndex, 1);

            return;
        }

        if (checkedCats.length === 0) { // all selected cats must be empty, so nothing to do
            questionDiv.innerHTML = "&lt;nothing&gt;";
            return;
        }
    }

    toggleCatsDiv = (catsButton, topbarUl) => () => {
        const isVisible = topbarUl.style.display !== 'none';
        if (isVisible) {
            catsButton.innerText = "↡ show categories ↡";
            topbarUl.style.display = 'none';
        } else {
            catsButton.innerText = "↟ hide categories ↟"
            topbarUl.style.display = 'inline-block';
        }
    }
    const topbarUl = document.getElementById('topbarUl');

    const catsButton = document.getElementById("catsButton");
    const catsButtonAction = toggleCatsDiv(catsButton, topbarUl);
    catsButtonAction();
    catsButton.addEventListener('click', catsButtonAction);

    fetch('questions.json')
        .then(response => response.text())
        .then(data => {
            const json = JSON.parse(data);
            const cats = Object.keys(json);

            cats.forEach((name, index) => {
                const count = json[name].length;
                const index1 = index + 1;
                topbarUl.insertAdjacentHTML('beforeend', `<li><input type="checkbox" name="cat_${index}" id="cat_${index}" value="${name}" checked><label for="cat_${index}" class="clickable">${index1}: ${name} (${count})</label></li>`);
            });

            const questionDiv = document.getElementById('question');
            const nextButtonAction = getRndQuestion(json, questionDiv);

            nextButtonAction();

            document.getElementById('nextButton').addEventListener('click', nextButtonAction);
        })
        .catch(error => console.error('Error loading the script:', error));
})()
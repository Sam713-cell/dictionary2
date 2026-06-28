// ---------- ELEMENTS ----------

const wordInput = document.getElementById("wordInput");
const searchBtn = document.getElementById("searchBtn");
const micBtn = document.getElementById("micBtn");
const speakBtn = document.getElementById("speakBtn");

const result = document.getElementById("result");
const loading = document.getElementById("loading");

const wordName = document.getElementById("wordName");
const simpleMeaning = document.getElementById("simpleMeaning");
const dictionaryMeaning = document.getElementById("dictionaryMeaning");
const synonyms = document.getElementById("synonyms");
const example = document.getElementById("example");

let currentWord = null;


// ---------- SEARCH BUTTON ----------

searchBtn.addEventListener("click", searchWord);

wordInput.addEventListener("keypress", function(e){

    if(e.key==="Enter"){
        searchWord();
    }

});


// ---------- SEARCH FUNCTION ----------

async function searchWord(){

    const word = wordInput.value.trim();

    if(word===""){
        alert("Please enter a word.");
        return;
    }

    loading.classList.remove("hidden");
    result.classList.add("hidden");

    try{

        const response = await fetch(
        `https://api.dictionaryapi.dev/api/v2/entries/en/${word}`);

        if(!response.ok){
            throw new Error();
        }

        const data = await response.json();

        const entry = data[0];

        const meaning =
        entry.meanings[0].definitions[0].definition ||
        "No meaning available.";

        const ex =
        entry.meanings[0].definitions[0].example ||
        "No example available.";

        let syn =
        entry.meanings[0].synonyms;

        if(!syn || syn.length===0){

            syn=["No synonyms available"];

        }

        currentWord={

            word:word,

            meaning:meaning,

            simple:createSimpleMeaning(meaning),

            example:ex,

            synonyms:syn

        };

        displayResult(currentWord);

    }

    catch(error){

        loading.classList.add("hidden");

        alert("Word not found.");

    }

}


// ---------- DISPLAY RESULT ----------

function displayResult(item){

    loading.classList.add("hidden");

    result.classList.remove("hidden");

    wordName.innerText=item.word;

    simpleMeaning.innerText=item.simple;

    dictionaryMeaning.innerText=item.meaning;

    synonyms.innerText=item.synonyms.join(", ");

    example.innerText=item.example;

}


// ---------- SIMPLE STUDENT MEANING ----------

function createSimpleMeaning(text){

    return "In simple words: " + text;

}


// ---------- SPEAKER ----------

speakBtn.addEventListener("click",function(){

    if(!currentWord) return;

    const speech=new SpeechSynthesisUtterance(currentWord.word);

    speech.lang="en-US";

    speech.rate=0.9;

    speech.pitch=1;

    speechSynthesis.speak(speech);

});


// ---------- VOICE SEARCH ----------

if('webkitSpeechRecognition' in window){

    const recognition =
    new webkitSpeechRecognition();

    recognition.lang="en-US";

    recognition.continuous=false;

    recognition.interimResults=false;

    micBtn.addEventListener("click",function(){

        recognition.start();

        micBtn.innerHTML="🎤...";

    });

    recognition.onresult=function(event){

        const text=
        event.results[0][0].transcript;

        wordInput.value=text;

        micBtn.innerHTML=
        '<i class="fas fa-microphone"></i>';

        searchWord();

    };

    recognition.onerror=function(){

        micBtn.innerHTML=
        '<i class="fas fa-microphone"></i>';

        alert("Voice recognition failed.");

    };

    recognition.onend=function(){

        micBtn.innerHTML=
        '<i class="fas fa-microphone"></i>';

    };

}
else{

    micBtn.style.display="none";

}


// -----------------------------
// SAVE WORD
// -----------------------------

const saveBtn = document.getElementById("saveBtn");

saveBtn.addEventListener("click", saveWord);

function saveWord(){

    if(currentWord==null){
        return;
    }

    let savedWords =
    JSON.parse(localStorage.getItem("savedWords")) || [];

    const exists = savedWords.some(item =>
        item.word.toLowerCase() ===
        currentWord.word.toLowerCase()
    );

    if(exists){

        alert("This word is already saved.");

        return;
    }

    savedWords.push(currentWord);

    localStorage.setItem(
        "savedWords",
        JSON.stringify(savedWords)
    );

    alert("Word saved successfully!");

}


// -----------------------------
// SEARCH HISTORY
// -----------------------------

function saveHistory(word){

    let history =
    JSON.parse(localStorage.getItem("history")) || [];

    history.unshift(word);

    history = [...new Set(history)];

    if(history.length>10){

        history.pop();

    }

    localStorage.setItem(
        "history",
        JSON.stringify(history)
    );

}

const oldSearch = searchWord;

searchWord = async function(){

    await oldSearch();

    if(currentWord){

        saveHistory(currentWord.word);

    }

}


// -----------------------------
// HISTORY BUTTON
// -----------------------------

const historyBtn =
document.getElementById("historyBtn");

historyBtn.addEventListener("click",function(){

    let history =
    JSON.parse(localStorage.getItem("history")) || [];

    if(history.length===0){

        alert("No search history.");

        return;

    }

    alert(
        "Recent Searches:\n\n"+
        history.join("\n")
    );

});


// -----------------------------
// SAVED WORDS PAGE
// -----------------------------

const savedBtn =
document.getElementById("savedBtn");

savedBtn.addEventListener("click",function(){

    window.location.href="saved.html";

});


// -----------------------------
// DARK MODE
// -----------------------------

const darkBtn =
document.getElementById("darkBtn");

if(localStorage.getItem("theme")==="dark"){

    document.body.classList.add("dark");

    darkBtn.innerHTML="☀ Light Mode";

}

darkBtn.addEventListener("click",function(){

    document.body.classList.toggle("dark");

    if(document.body.classList.contains("dark")){

        localStorage.setItem("theme","dark");

        darkBtn.innerHTML="☀ Light Mode";

    }

    else{

        localStorage.setItem("theme","light");

        darkBtn.innerHTML="🌙 Dark Mode";

    }

});


// -----------------------------
// BETTER SIMPLE MEANING
// -----------------------------

function createSimpleMeaning(text){

    return text
        .replace("the act of","Doing")
        .replace("the process of","The way of")
        .replace("a person who","Someone who")
        .replace("an act of","Doing")
        .replace("the ability to","Being able to")
        .replace("used to","Something used to");

}

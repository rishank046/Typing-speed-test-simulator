let currentDifficulty = "easy";
let currentMode = "passage";
let passage, isTestRunning = false, index = 0;
let incorrectChars = 0;
let testStartTimeStamp;
let personalBestScore = 0;

const difficultySelect = document.querySelector(".difficultyBox");
const modeSelect = document.querySelector(".modes");
const startTestButton = document.querySelector("#startTest");
const startTestScreen = document.querySelector(".startingScreen");
const testParagraph = document.querySelector(".testParagraph");
const userInput = document.querySelector("#userInput");
const timeValue = document.querySelector('#timeValue');
const wpmValue = document.querySelector('#wpmValue');
const accuracyValue = document.querySelector('#accuracyValue');
const certificate = document.querySelector('.certificate');
const retryButton = document.querySelector('#retryButton');
let timeInterval;

// to render the first default mode passage
updatePassage();

// test emulator that haldles all the things happening here
function passageTestEmulator(isPassageMode) {
  index = 0;
  incorrectChars = 0;
  
  if(isPassageMode){
    
  }
  else{
     userInput.removeEventListener("input", handleTestVisuals);
     userInput.addEventListener("input", handleTestVisuals);
  
     testStartTimeStamp = performance.now();
     timeInterval = setInterval(function(){
     let time = performance.now() - testStartTimeStamp;
     time = time / (1000 * 60);
     console.log(time);
    
     const [wpm , accuracy] = calculateTestResults(time);
     scoreBoardUpdate(wpm , time , accuracy);
     if(index === passage.length){
        endTest(time);
     }
   },1000)
  }
 
}

// function to update score board values WPM , Time and Accuracy
function scoreBoardUpdate(wpm , time , accuracy) {
  // update time
  timeValue.textContent = `Time : ${parseInt(time*60)} sec`;
  wpmValue.textContent = `WPM : ${wpm < 0 ? 0 : wpm}`;
  accuracyValue.textContent = `Accuracy : ${parseInt(accuracy)}%`;
}

// function to calculate WPM and accuracy
function calculateTestResults(timeInMinutes) {  
  let grossWPM = ((index / 5) / timeInMinutes);
  let netWPM = (grossWPM - (incorrectChars / timeInMinutes));
  let accuracyValue = ((passage.length - incorrectChars) / passage.length) *100;
  return [parseInt(netWPM) , accuracyValue];
}

// function to end test and remove time interval and event listener from userInput
function endTest(time) {
  userInput.value = "";
  index = 0;
  clearInterval(timeInterval);
  userInput.removeEventListener("input", handleTestVisuals);
  timeValue.textContent = `Time : 0 sec`;
  wpmValue.textContent = `WPM : 0`;
  accuracyValue.textContent = `Accuracy : 0%`;

  const averageWPM = ((passage.length / 5) / time) - (incorrectChars / time);
  updatePassage();
  showCertificate(parseInt(averageWPM) , ((passage.length - incorrectChars) / passage.length) *100)
}


// function for handling visual effects when entered char is wrong or right
function handleTestVisuals(event) {
  let spanPassage = testParagraph.children;
  let currentInput = event.data;

  if (currentInput) {
    if (currentInput === passage[index]) {
      console.log("correct");
      spanPassage[index].style.color = "green";
      spanPassage[index].style.backgroundColor = "rgba(0, 255, 0, 0.1)"
    } else {
      console.log("incorrect");
      spanPassage[index].style.color = "red";
      spanPassage[index].style.backgroundColor = "rgba(255, 0, 0, 0.1)"
      incorrectChars++;
    }
    spanPassage[index].style.border = "none";
    index++;
    if (index < spanPassage.length) {
      spanPassage[index].style.borderBottom = "1px solid white";
    }
  }
}

// function to fetch the passage data and fetch a random passage according to the difficulty
async function updatePassage() {
  let randomIndex = parseInt(Math.random() * 10);
  let spanPassage = "";
  passage = await fetch("./data.json");
  passage = await passage.json();

  // json gives string so spread operator made it a array of characters
  passage = [...passage[currentDifficulty][randomIndex].text];

  // pushed each character inside a span element
  passage.forEach(function (character) {
    spanPassage += "<span>" + character + "</span>";
  });
  testParagraph.innerHTML = spanPassage;
}

// function for difficulty and mode changing facility
function changeCurrentModeStyle(event) {
  let childrens = Array.from(event.currentTarget.children);
  if (event.target.nodeName === "BUTTON") {
    childrens.forEach(function (element) {
      if (element.nodeName === "BUTTON") {
        element.classList.remove("currentModeStyle");
      }
    });
    event.target.classList.add("currentModeStyle");
  }

  // rerender the start test screen cause changing test mode or difficulty stops the test
  startTestScreen.style.display = "flex";
}

function showCertificate(averageWPM , accuracy){
  // set the personal best score
  const resultDiv = document.querySelector('.results');
  const resultChild = resultDiv.children;
  const lastChild = certificate.lastElementChild;
  const firstChild = certificate.firstChild;
  if(personalBestScore && averageWPM > personalBestScore){
    certificate.style.flexDirection = 'column';
    resultChild[0].style.display = 'none'
    firstChild.src = './assets/images/icon-personal-best.svg'
    lastChild.style.marginTop = '50vh';
    lastChild.style.position = 'absolute'
    lastChild.src = './assets/images/pattern-confetti.svg';
    resultChild[1].textContent = 'High Score Smashed!';
    resultChild[2].textContent = "You're getting faster. That was incredible typing."  
  }
  if(averageWPM < personalBestScore){
    const resultDiv = document.querySelector('.results');
    certificate.style.flexDirection = 'row';
    resultChild[0].style.display = 'block'
    firstChild.src = './assets/images/pattern-star-2.svg';
    lastChild.style.marginTop = '50vh';
    lastChild.style.position = 'static'
    lastChild.src = './assets/images/pattern-star-1.svg';
    resultChild[1].textContent = 'Yoo Test Completed!';
    resultChild[2].textContent = "That was good but you can do better." 
  }
  personalBestScore = personalBestScore < averageWPM ? averageWPM : personalBestScore;
  localStorage.setItem('personalBestScore' , personalBestScore);

  // show the certificate
  certificate.style.display = 'flex';
  if(accuracy < 90){
    document.querySelector('#accuracyResult').style.color = 'red';
  }
  else{
    document.querySelector('#accuracyResult').style.color = 'green';
  }
  document.querySelector('#wpmResult').textContent = `${parseInt(averageWPM)}`;
  document.querySelector('#accuracyResult').textContent = `${parseInt(accuracy)}%`;
  document.querySelector('#charantersResult').textContent = `${passage.length}/${incorrectChars}`;
}

// event listener for difficulty selection
difficultySelect.addEventListener("click", function (event) {
  changeCurrentModeStyle(event);
  if (event.target.nodeName === "BUTTON") {
    currentDifficulty = event.target.textContent.toLowerCase();
    updatePassage();
  }
});

// event listener for mode selection
modeSelect.addEventListener("click", function (event) {
  changeCurrentModeStyle(event);
  if (event.target.nodeName === "BUTTON")
    currentMode = event.target.textContent.toLowerCase();
});

// event listener for starting test and removing the starting screen
startTestButton.addEventListener("click", function (event) {
  event.currentTarget.parentElement.style.display = "none";
  const previouBestScore = localStorage.getItem('personalBestScore');
  personalBestScore = personalBestScore >  previouBestScore ? personalBestScore : previouBestScore;
  document.querySelector('#personalBest').textContent = personalBestScore;
  userInput.focus();
  passageTestEmulator();
});

retryButton.addEventListener('click' , function(event){
  certificate.style.display = 'none';
  startTestScreen.style.display = "flex";
  const previouBestScore = localStorage.getItem('personalBestScore');
  personalBestScore = personalBestScore >  previouBestScore ? personalBestScore : previouBestScore;
  document.querySelector('#personalBest').textContent = personalBestScore;
})

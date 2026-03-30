/*анімація букв при загрузці*/
var textWrapper = document.querySelector('.ml12');
/*анімація окремо кожної літери*/
textWrapper.innerHTML = textWrapper.textContent.replace(/\S/g, "<span class='letter'>$&</span>");

/*початок анімації при відкритті сторінки*/
var animationTimeline = anime.timeline({
      autoplay: true
   })
   .add({
      targets: '.ml12 .letter',
      translateX: [40, 0],
      translateZ: 0,
      opacity: [0, 1],
      easing: "easeOutExpo",
      duration: 200,
      delay: (el, i) => 500 + 30 * i
   }).add({
      targets: '.ml12 .letter',
      translateX: [0, -30],
      opacity: [1, 0],
      easing: "easeInExpo",
      duration: 200,
      delay: (el, i) => 100 + 30 * i,
	  /*робимо блок видимим*/
      complete: function (anim) {
         var siteInfo = document.getElementById('site-info');
         if (siteInfo) {
            siteInfo.style.display = 'block';
         }
      }
   });

/*рогрортання першого меню*/
var currentRow = 1;

function toggleCatalog() {
   var secondRow = document.getElementById("second-row");
   var thirdRow = document.getElementById("third-row");
   var catalogButton = document.getElementById("catalogButton");

   if (currentRow === 1) {
      secondRow.style.display = "flex";
      currentRow = 2;
      catalogButton.innerText = "Наступна сторінка";
   } else if (currentRow === 2) {
      thirdRow.style.display = "flex";
      currentRow = 3;
      catalogButton.style.display = "none";
      var collapseButton = document.getElementById("collapseButton");
      collapseButton.style.display = "block";
   }
}
/*згортання першого меню*/
function collapseCatalog() {
   var secondRow = document.getElementById("second-row");
   var thirdRow = document.getElementById("third-row");
   var catalogButton = document.getElementById("catalogButton");

   if (currentRow === 3) {
      thirdRow.style.display = "none";
      currentRow = 2;
      catalogButton.style.display = "block";
   } else if (currentRow === 2) {
      secondRow.style.display = "none";
      currentRow = 1;
      catalogButton.innerText = "Наступна сторінка";
      var collapseButton = document.getElementById("collapseButton");
      collapseButton.style.display = "none";
   }
}
/*розгортання другого меню*/
var currentRow2 = 1;

function toggleCatalog2() {
   var secondRow2 = document.getElementById("second-row2");
   var catalogButton2 = document.getElementById("catalogButton2");
   var collapseButton2 = document.getElementById("collapseButton2");

   if (currentRow2 === 1) {
      secondRow2.style.display = "flex";
      currentRow2 = 2;
      catalogButton2.style.display = "none";
      collapseButton2.style.display = "block";
   }
}
/*згортання другого меню*/
function collapseCatalog2() {
   var secondRow2 = document.getElementById("second-row2");
   var catalogButton2 = document.getElementById("catalogButton2");
   var collapseButton2 = document.getElementById("collapseButton2");

   if (currentRow2 === 2) {
      secondRow2.style.display = "none";
      currentRow2 = 1;
      catalogButton2.style.display = "block";
      collapseButton2.style.display = "none";
   }
}
/*розгортання третього меню*/
var currentRow3 = 1;

function toggleCatalog3() {
   var secondRow3 = document.getElementById("second-row3");
   var catalogButton3 = document.getElementById("catalogButton3");
   var collapseButton3 = document.getElementById("collapseButton3");

   if (currentRow3 === 1) {
      secondRow3.style.display = "flex";
      currentRow3 = 2;
      catalogButton3.style.display = "none";
      collapseButton3.style.display = "block";
   }
}
/*згортання третього меню*/
function collapseCatalog3() {
   var secondRow3 = document.getElementById("second-row3");
   var catalogButton3 = document.getElementById("catalogButton3");
   var collapseButton3 = document.getElementById("collapseButton3");

   if (currentRow3 === 2) {
      secondRow3.style.display = "none";
      currentRow3 = 1;
      catalogButton3.style.display = "block";
      collapseButton3.style.display = "none";
   }
}

/*з'являється вікно після відправки повідомлення*/
function showModal() {
   var modal = document.getElementById('thankYouModal');
   modal.style.display = 'block';
   setTimeout(function () {
      modal.style.display = 'none';
   }, 2500);
}
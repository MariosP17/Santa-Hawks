const navBar = document.querySelector("nav"),
menuIcon = document.querySelector(".menu-icon")

function toggleMenu() {     
  if (navBar.classList.contains('open')) {
    navBar.classList.remove('open');
    menuIcon.classList.remove('rotate');
  } else {
    navBar.classList.add('open');
    menuIcon.classList.add('rotate');
  }
}
  
document.addEventListener('click', function(event) {
  if (!navBar.contains(event.target) && !menuIcon.contains(event.target)) {
    navBar.classList.remove('open');
    menuIcon.classList.remove('rotate');
  }
});
document.querySelectorAll('.nav-link').forEach(link => {
// Compare the path (ignores domain and query parameters)
if ((link.href === window.location.href || 
    link.pathname === window.location.pathname) && link.href.includes(window.location.origin + "/")) {
  link.classList.add('active');
}
});
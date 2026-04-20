// Squad page — placeholder until Google Form is connected
Data.onReady(players => {
  // Form link will be updated when Google Form is created
  const formLink = document.getElementById('form-link');
  formLink.addEventListener('click', (e) => {
    e.preventDefault();
    alert('Google Form link will be added once the form is set up!');
  });
});

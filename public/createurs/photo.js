// Si la photo n'est pas encore là, on affiche un cadre « en restauration ».
{
  const img = document.getElementById('photo');
  const ph = () => { const d = document.createElement('div'); d.className = 'ph'; d.textContent = 'Photo en cours de restauration'; img.replaceWith(d); };
  if (img.complete && !img.naturalWidth) ph(); else img.addEventListener('error', ph);
}

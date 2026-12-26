(function () {
  var meta = document.querySelector('meta[name="rsi-asset-base"]');
  var base = (meta && meta.getAttribute('content')) || '/assets/img';
  var images = document.querySelectorAll('[data-rsi-img]');
  for (var i = 0; i < images.length; i += 1) {
    images[i].src = base.replace(/\/$/, '') + '/' + images[i].getAttribute('data-rsi-img');
  }
})();

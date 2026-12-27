//  Get the elements
var fullName = document.getElementById("fullName");
var phoneNumber = document.getElementById("phoneNumber");
var emailAddress = document.getElementById("emailAddress");
var address = document.getElementById("address");
var group = document.getElementById("group");
var notes = document.getElementById("notes");
var isFavorite = document.getElementById("isFavorite");
var isEmergency = document.getElementById("isEmergency");
var photoInput = document.getElementById("photoInput");
var searchInput = document.getElementById("searchInput");
var saveBtn = document.getElementById("saveContactBtn");
var updateBtn = document.getElementById("updateContactBtn");
var modalElement = document.getElementById("addContactModal");
var photoPreview = document.querySelector(".contact-photo-preview");

//  Data
var contacts = [];
var currentIndex = -1;
var currentPhoto = "";
var colors = ["#3b82f6", "#ef4444", "#10b981", "#f97316", "#6366f1", "#ec4899"];

if (localStorage.getItem("contacts") != null) {
  contacts = JSON.parse(localStorage.getItem("contacts"));
}

display();

function saveToStorage() {
  try {
    localStorage.setItem("contacts", JSON.stringify(contacts));
    return true;
  } catch (error) {
    Swal.fire("Storage is full", "Try a smaller photo", "error");
    return false;
  }
}

//  Add and update
saveBtn.onclick = saveContact;
updateBtn.onclick = saveContact;

function saveContact() {
  if (isValid() == false) {
    return;
  }

  var contact = {
    name: fullName.value.trim(),
    phone: phoneNumber.value.trim(),
    email: emailAddress.value.trim(),
    address: address.value.trim(),
    group: group.value,
    notes: notes.value.trim(),
    favorite: isFavorite.checked,
    emergency: isEmergency.checked,
    photo: currentPhoto
  };

  var oldContacts = contacts.slice(); 
  var message;

  if (currentIndex == -1) {
    contact.color = colors[contacts.length % colors.length];
    contacts.push(contact);
    message = "Contact added";
  } else {
    contact.color = contacts[currentIndex].color;
    contacts[currentIndex] = contact;
    message = "Contact updated";
  }

  if (saveToStorage() == false) {
    contacts = oldContacts;
    return;
  }

  display();
  closeModal();
  Swal.fire(message, "", "success");
}

function openModal() {
  document.getElementById("addContactBtn").click();
}

function closeModal() {
  document.querySelector("#addContactModal .btn-close").click();
}

//  Validation
function isValid() {
  var nameRegex = /^[A-Za-z\u0621-\u064A ]{2,50}$/; 
  var phoneRegex = /^01[0125][0-9]{8}$/; 
  var emailRegex = /^[^ @]+@[^ @]+\.[^ @]+$/; 

  var name = fullName.value.trim();
  var phone = phoneNumber.value.trim();
  var email = emailAddress.value.trim();

  var nameOk = nameRegex.test(name);
  var phoneOk = phoneRegex.test(phone);
  var emailOk = email == "" || emailRegex.test(email);

  showError(fullName, "nameError", nameOk);
  showError(phoneNumber, "phoneError", phoneOk);
  showError(emailAddress, "emailError", emailOk);

  if (nameOk == false || phoneOk == false || emailOk == false) {
    return false;
  }

  for (var i = 0; i < contacts.length; i++) {
    if (i != currentIndex && contacts[i].phone == phone) {
      Swal.fire("Duplicate phone", "This number belongs to " + contacts[i].name, "error");
      return false;
    }
  }
  return true;
}

function showError(input, errorId, isOk) {
  var message = document.getElementById(errorId);
  if (isOk) {
    message.classList.add("d-none");
    input.classList.remove("is-invalid");
  } else {
    message.classList.remove("d-none");
    input.classList.add("is-invalid");
  }
}

//  Display
function display() {
  var term = searchInput.value.toLowerCase();
  var cards = "";
  var favorites = "";
  var emergencies = "";
  var favoritesTotal = 0;
  var emergencyTotal = 0;

  for (var i = 0; i < contacts.length; i++) {
    var c = contacts[i];

    if (
      c.name.toLowerCase().includes(term) ||
      c.phone.includes(term) ||
      c.email.toLowerCase().includes(term)
    ) {
      cards += createCard(c, i);
    }
    if (c.favorite) {
      favorites += createSideCard(c, "favorites-call");
      favoritesTotal++;
    }
    if (c.emergency) {
      emergencies += createSideCard(c, "emergency-call");
      emergencyTotal++;
    }
  }

  if (cards == "") {
    cards = '<p class="empty-state">No contacts found</p>';
  }
  if (favorites == "") {
    favorites = '<p class="empty-state">No favorites yet</p>';
  }
  if (emergencies == "") {
    emergencies = '<p class="empty-state">No emergency contacts</p>';
  }

  document.getElementById("rowData").innerHTML = cards;
  document.getElementById("favoritesList").innerHTML = favorites;
  document.getElementById("emergencyList").innerHTML = emergencies;
  document.getElementById("totalContacts").innerHTML = contacts.length;
  document.getElementById("contactsCount").innerHTML = contacts.length;
  document.getElementById("favoritesCount").innerHTML = favoritesTotal;
  document.getElementById("emergencyCount").innerHTML = emergencyTotal;
}

function clean(text) {
  text = text.replaceAll("&", "&amp;");
  text = text.replaceAll("<", "&lt;");
  text = text.replaceAll(">", "&gt;");
  text = text.replaceAll('"', "&quot;");
  return text;
}

function getAvatar(c) {
  if (c.photo) {
    return '<img src="' + c.photo + '">';
  }
  var words = c.name.split(" ");
  var initials = words[0][0];
  if (words.length > 1) {
    initials += words[words.length - 1][0];
  }
  return initials.toUpperCase();
}

function createCard(c, i) {
  var avatarClass = "contact-avatar";
  var emailDetail = "";
  var emailButton = "";
  var addressDetail = "";
  var groupTag = "";
  var emergencyTag = "";
  var favoriteClass = "";
  var emergencyClass = "";
  var starIcon = "far fa-star"; 
  var heartIcon = "far fa-heart";
  if (c.favorite) {
    avatarClass += " favorite";
    favoriteClass = "active";
    starIcon = "fas fa-star"; 
  }
  if (c.emergency) {
    avatarClass += " emergency";
    emergencyClass = "active";
    heartIcon = "fas fa-heart";
    emergencyTag = '<span class="tag emergency"><i class="fas fa-heartbeat"></i> Emergency</span>';
  }
  if (c.email != "") {
    emailDetail = '<div class="contact-detail email"><i class="fas fa-envelope"></i><span>' + clean(c.email) + '</span></div>';
    emailButton = '<a class="contact-action email" href="mailto:' + clean(c.email) + '"><i class="fas fa-envelope"></i></a>';
  }
  if (c.address != "") {
    addressDetail = '<div class="contact-detail address"><i class="fas fa-map-marker-alt"></i><span>' + clean(c.address) + '</span></div>';
  }
  if (c.group != "") {
    var groupName = c.group.charAt(0).toUpperCase() + c.group.slice(1); 
    groupTag = '<span class="tag ' + c.group + '">' + groupName + '</span>';
  }

  // 2. Put the card together
  var card = '<div class="col-md-6"><div class="contact-card">';

  card += '<div class="contact-header">';
  card += '<div class="' + avatarClass + '" style="background: ' + c.color + '">' + getAvatar(c) + '</div>';
  card += '<div class="contact-info"><h4>' + c.name + '</h4></div>';
  card += '</div>';

  card += '<div class="contact-details">';
  card += '<div class="contact-detail phone"><i class="fas fa-phone"></i><span>' + c.phone + '</span></div>';
  card += emailDetail + addressDetail;
  card += '<small>' + clean(c.notes) + '</small>';
  card += '</div>';

  card += '<div class="contact-tags">' + groupTag + emergencyTag + '</div>';

  card += '<div class="contact-actions">';
  card += '<a class="contact-action call" href="tel:' + c.phone + '"><i class="fas fa-phone"></i></a>';
  card += emailButton;
  card += '<button class="contact-action favorite ' + favoriteClass + '" onclick="toggleFavorite(' + i + ')"><i class="' + starIcon + '"></i></button>';
  card += '<button class="contact-action emergency ' + emergencyClass + '" onclick="toggleEmergency(' + i + ')"><i class="' + heartIcon + '"></i></button>';
  card += '<button class="contact-action" onclick="editContact(' + i + ')"><i class="fas fa-edit"></i></button>';
  card += '<button class="contact-action delete" onclick="deleteContact(' + i + ')"><i class="fas fa-trash"></i></button>';
  card += '</div>';

  card += '</div></div>';
  return card;
}

function createSideCard(c, buttonClass) {
  var card = '<div class="sidebar-contact-card">';
  card += '<div class="sidebar-contact-avatar" style="background: ' + c.color + '">' + getAvatar(c) + '</div>';
  card += '<div class="sidebar-contact-info"><h5>' + c.name + '</h5><p>' + c.phone + '</p></div>';
  card += '<a class="sidebar-call-btn ' + buttonClass + '" href="tel:' + c.phone + '"><i class="fas fa-phone"></i></a>';
  card += '</div>';
  return card;
}

//  Buttons on each card
function toggleFavorite(i) {
  contacts[i].favorite = !contacts[i].favorite; // true <-> false
  saveToStorage();
  display();
}

function toggleEmergency(i) {
  contacts[i].emergency = !contacts[i].emergency;
  saveToStorage();
  display();
}

function deleteContact(i) {
  var question = Swal.fire({
    title: "Are you sure?",
    text: "Delete " + contacts[i].name + "?",
    icon: "warning",
    showCancelButton: true,
    confirmButtonText: "Delete"
  });

  question.then(function (result) {
    if (result.isConfirmed) {
      contacts.splice(i, 1);
      saveToStorage();
      display();
      Swal.fire("Deleted", "", "success");
    }
  });
}

function editContact(i) {
  var c = contacts[i];

  fullName.value = c.name;
  phoneNumber.value = c.phone;
  emailAddress.value = c.email;
  address.value = c.address;
  group.value = c.group;
  notes.value = c.notes;
  isFavorite.checked = c.favorite;
  isEmergency.checked = c.emergency;
  currentPhoto = c.photo;
  showPhoto();

  saveBtn.classList.add("d-none");
  updateBtn.classList.remove("d-none");

  openModal();
  currentIndex = i;
}

//  Search
searchInput.oninput = display;

//  Photo
photoInput.onchange = function () {
  var file = photoInput.files[0];
  if (file == undefined) {
    return;
  }

  if (file.size > 500000) {
    Swal.fire("Photo too big", "Choose a photo under 500 KB", "error");
    return;
  }

  var reader = new FileReader();
  reader.onload = function () {
    currentPhoto = reader.result;
    showPhoto();
  };
  reader.readAsDataURL(file);
};

function showPhoto() {
  if (currentPhoto) {
    photoPreview.innerHTML = '<img src="' + currentPhoto + '">';
  } else {
    photoPreview.innerHTML = '<i class="fas fa-user"></i>';
  }
}

modalElement.addEventListener("hidden.bs.modal", function () {
  document.getElementById("contactForm").reset();
  showError(fullName, "nameError", true);
  showError(phoneNumber, "phoneError", true);
  showError(emailAddress, "emailError", true);
  currentIndex = -1;
  currentPhoto = "";
  showPhoto();
  saveBtn.classList.remove("d-none");
  updateBtn.classList.add("d-none");
});

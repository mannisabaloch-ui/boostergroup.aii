document.addEventListener('DOMContentLoaded', () => {
  // 1. Intersection Observer for fade-in animations
  const fadeElements = document.querySelectorAll('.fade-in');
  const fadeObserver = new IntersectionObserver((entries, observer) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('visible');
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.1, rootMargin: "0px 0px -50px 0px" });

  fadeElements.forEach(el => fadeObserver.observe(el));

  // 2. Animated Stats Counter
  const counters = document.querySelectorAll('.counter');
  let hasCounted = false;

  const countObserver = new IntersectionObserver((entries) => {
    if(entries[0].isIntersecting && !hasCounted) {
      hasCounted = true;
      counters.forEach(counter => {
        const updateCount = () => {
          const target = +counter.getAttribute('data-target');
          const count = +counter.innerText;
          const inc = target / 100;
          if (count < target) {
            counter.innerText = Math.ceil(count + inc);
            setTimeout(updateCount, 20);
          } else {
            counter.innerText = target + (target > 100 ? '+' : '%');
          }
        };
        updateCount();
      });
    }
  }, { threshold: 0.5 });
  
  const statsSection = document.querySelector('.stats');
  if(statsSection) countObserver.observe(statsSection);

  // 3. FAQ Accordion
  const faqItems = document.querySelectorAll('.faq-question');
  faqItems.forEach(item => {
    item.addEventListener('click', () => {
      const answer = item.nextElementSibling;
      const icon = item.querySelector('.faq-icon');
      
      const isOpen = answer.classList.contains('open');
      
      document.querySelectorAll('.faq-answer').forEach(a => a.classList.remove('open'));
      document.querySelectorAll('.faq-icon').forEach(i => i.classList.remove('open'));

      if (!isOpen) {
        answer.classList.add('open');
        icon.classList.add('open');
      }
    });
  });

  // 4. Form Submissions
  function handleFormSubmit(form, successMsgId, extraCallback) {
    const formData = new FormData(form);
    formData.append("_captcha", "false");
    formData.append("_subject", "New Submission from Boosters Group Website");
    
    const btn = form.querySelector('button[type="submit"]');
    const originalText = btn.innerText;
    btn.innerText = "Sending...";
    btn.disabled = true;

    fetch("https://formsubmit.co/ajax/mannisabaloch@gmail.com", {
        method: "POST",
        body: formData
    })
    .then(response => response.json())
    .then(data => {
        btn.innerText = originalText;
        btn.disabled = false;
        
        if (data.success === "true" || data.success === true) {
            const successMsg = document.getElementById(successMsgId);
            if (successMsg) successMsg.style.display = 'block';
            form.reset();
            if (extraCallback) extraCallback();
            setTimeout(() => {
                if (successMsg) successMsg.style.display = 'none';
            }, 5000);
        } else {
            console.error("FormSubmit Error:", data);
            alert("There was an error sending your form. Please ensure the email is activated or try again later.");
        }
    })
    .catch(error => {
        console.error("Fetch Error:", error);
        btn.innerText = originalText;
        btn.disabled = false;
        alert("There was an error sending your form. Please try again.");
    });
  }

  const visaForm = document.getElementById('visaForm');
  if (visaForm) {
    visaForm.addEventListener('submit', (e) => {
      e.preventDefault();
      handleFormSubmit(visaForm, 'visaFormSuccess');
    });
  }

  const contactForm = document.getElementById('contactForm');
  if (contactForm) {
    contactForm.addEventListener('submit', (e) => {
      e.preventDefault();
      handleFormSubmit(contactForm, 'contactFormSuccess');
    });
  }

  const jobForm = document.getElementById('jobApplicationForm');
  if (jobForm) {
    jobForm.addEventListener('submit', (e) => {
      e.preventDefault();
      
      const resetCallback = () => {
        const urlParams = new URLSearchParams(window.location.search);
        const categoryUrl = urlParams.get('category');
        const categorySelect = document.getElementById('jobCategory');
        if (categoryUrl && categorySelect && categorySelect.tagName === 'SELECT') {
          categorySelect.value = categoryUrl;
          populateRoles(categoryUrl);
        } else {
          // Note: populateRoles might be hoisted depending on its scope but it's defined later
          if (typeof populateRoles === 'function') populateRoles('');
        }
      };
      
      handleFormSubmit(jobForm, 'jobFormSuccess', resetCallback);
    });
  }

  const jobRoles = {
    'white-collar': [
      'Office Administrator', 'Receptionist', 'Data Entry Operator', 'Office Assistant', 
      'Document Controller', 'Accountant', 'Accounts Assistant', 'Sales Executive', 
      'Marketing Executive', 'Digital Marketing Specialist', 'Social Media Manager', 
      'IT Support Technician', 'Web Developer', 'Network Engineer', 'HR Executive', 
      'Project Manager', 'Operations Manager', 'Admin Manager', 'Customer Service Representative', 
      'Logistics Coordinator', 'Civil Engineer', 'Graphic Designer', 'AC Technician', 'Security (With Sira)'
    ],
    'driver': [
      'Light Vehicle Driver (Car / Pickup)', 'Company Driver', 'Delivery Driver', 'Courier Driver', 
      'Bike Delivery Rider', 'Van Driver', 'Truck Driver', 'Heavy Bus Driver', 'Trailer Driver', 
      'Construction Vehicle Driver', 'Forklift Operator', 'Crane Operator', 'Excavator Driver', 
      'Bulldozer Operator', 'Staff Transport Driver', 'Limousine Driver'
    ],
    'restaurant': [
      'Chef', 'Sous Chef', 'Commis Chef', 'Cook', 'Kitchen Helper', 'Barista', 'Bartender', 
      'Juice Maker', 'Steward', 'Dishwasher', 'Cashier', 'Receptionist (Restaurant)', 
      'Order Taker', 'Restaurant Manager', 'Assistant Manager', 'Supervisor'
    ],
    'labour': [
      'General Labour', 'Construction Helper', 'Mason Helper', 'Steel Fixer Helper', 
      'Scaffolding Helper', 'Electrician Helper', 'Plumber Helper', 'AC Technician Helper', 
      'Carpenter Helper', 'Painter Helper', 'Factory Worker', 'Packing Helper', 'Warehouse Assistant', 
      'Loading / Unloading Worker', 'Store Helper', 'Cleaner', 'Office Cleaner', 'Building Cleaner', 
      'Restaurant Cleaner', 'Housekeeping Staff', 'Maintenance Helper', 'Gardener', 
      'Helper (Delivery / Transport)'
    ]
  };

  // 5. Dynamic Job Role Logic
  const categorySelect = document.getElementById('jobCategory');
  const specificRoleSelect = document.getElementById('specificRole');

  function populateRoles(category) {
    if (!specificRoleSelect) return;
    
    if (category && jobRoles[category]) {
      specificRoleSelect.parentElement.style.display = 'block';
      specificRoleSelect.innerHTML = '<option value="" disabled selected>Select a role...</option>';
      jobRoles[category].forEach(role => {
        const option = document.createElement('option');
        option.value = role;
        option.textContent = role;
        specificRoleSelect.appendChild(option);
      });
    } else {
      specificRoleSelect.parentElement.style.display = 'none';
      specificRoleSelect.innerHTML = '<option value="" disabled selected>Select a role...</option>';
    }
  }

  if (categorySelect && categorySelect.tagName === 'SELECT') {
    // Handle manual selection changes
    categorySelect.addEventListener('change', (e) => {
      populateRoles(e.target.value);
    });

    // Parse URL on load (if coming from home page cards)
    const urlParams = new URLSearchParams(window.location.search);
    const categoryUrl = urlParams.get('category');
    if (categoryUrl) {
      categorySelect.value = categoryUrl;
      populateRoles(categoryUrl);
    } else {
      populateRoles(''); // Initialize as empty/hidden
    }
  }
});

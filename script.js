console.log("SCRIPT LOADED");

document.addEventListener('DOMContentLoaded', function() {
  const form = document.getElementById('analyzerForm');
  const resumeInput = document.getElementById('resume');
  const jobInput = document.getElementById('jobDescription');
  const analyzeBtn = document.getElementById('analyzeBtn');
  const btnText = document.getElementById('btnText');
  const spinner = document.getElementById('spinner');
  const errorMessage = document.getElementById('errorMessage');
  const resultCard = document.getElementById('resultCard');
  
  // Score elements
  const scoreText = document.getElementById('scoreText');
  const scoreProgress = document.getElementById('scoreProgress');
  const matchLabel = document.getElementById('matchLabel');
  
  // Skills elements
  const matchingSkills = document.getElementById('matchingSkills');
  const missingSkills = document.getElementById('missingSkills');
  
  // Circle circumference for progress animation
  const radius = 54;
  const circumference = 2 * Math.PI * radius;
  scoreProgress.style.strokeDasharray = circumference;
  scoreProgress.style.strokeDashoffset = circumference;
  
  form.addEventListener('submit', async function(e) {
    e.preventDefault();
    
    const resume = resumeInput.value.trim();
    const job = jobInput.value.trim();
    
    // Validation
    if (!resume || !job) {
      showError('Please fill in both the resume and job description fields.');
      return;
    }
    
    // Hide previous results and errors
    hideError();
    resultCard.classList.remove('show');
    
    // Show loading state
    setLoading(true);
    
    try {
      const formData = new FormData();
      formData.append('resume', resume);
      formData.append('job', job);
      
      const response = await fetch('/', {
        method: 'POST',
        body: formData
      });
      
      if (!response.ok) {
        throw new Error('Failed to analyze. Please try again.');
      }
      
      const data = await response.json();
      displayResults(data);
      
    } catch (err) {
      showError(err.message || 'An error occurred. Please try again.');
    } finally {
      setLoading(false);
    }
  });
  
  function setLoading(isLoading) {
    analyzeBtn.disabled = isLoading;
    spinner.style.display = isLoading ? 'block' : 'none';
    btnText.textContent = isLoading ? 'Analyzing...' : '🔍 Analyze Compatibility';
  }
  
  function showError(message) {
    errorMessage.textContent = message;
    errorMessage.classList.add('show');
  }
  
  function hideError() {
    errorMessage.classList.remove('show');
  }
  
  function displayResults(data) {
    const score = data.score || 0;
    const matching = data.matching || [];
    const missing = data.missing || [];
    
    // Update score circle
    scoreText.textContent = `${score}%`;
    
    // Animate progress circle
    const offset = circumference - (score / 100) * circumference;
    scoreProgress.style.strokeDashoffset = offset;
    
    // Set color based on score
    let color, labelClass, labelText;
    if (score >= 70) {
      color = '#22c55e';
      labelClass = 'excellent';
      labelText = '🎉 Excellent Match!';
    } else if (score >= 40) {
      color = '#f97316';
      labelClass = 'average';
      labelText = '👍 Average Match';
    } else {
      color = '#ef4444';
      labelClass = 'low';
      labelText = '⚠️ Low Match';
    }
    
    scoreProgress.style.stroke = color;
    scoreText.style.color = color;
    matchLabel.textContent = labelText;
    matchLabel.className = 'match-label ' + labelClass;
    
    // Display matching skills
    matchingSkills.innerHTML = '';
    if (matching.length > 0) {
      matching.forEach(skill => {
        const pill = document.createElement('span');
        pill.className = 'skill-pill matching';
        pill.textContent = skill;
        matchingSkills.appendChild(pill);
      });
    } else {
      matchingSkills.innerHTML = '<span class="no-skills">No matching skills found</span>';
    }
    
    // Display missing skills
    missingSkills.innerHTML = '';
    if (missing.length > 0) {
      missing.forEach(skill => {
        const pill = document.createElement('span');
        pill.className = 'skill-pill missing';
        pill.textContent = skill;
        missingSkills.appendChild(pill);
      });
    } else {
      missingSkills.innerHTML = '<span class="no-skills">No missing skills identified</span>';
    }
    
    // Show result card with animation
    resultCard.classList.add('show');
    
    // Scroll to results
    resultCard.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }
});


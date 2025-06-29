// Pokedex Adventure functionality! 
document.addEventListener('DOMContentLoaded', function() {
    const fetchButton = document.getElementById("fetchButton");
    const pokemonNameInput = document.getElementById("pokemonName");
    const statusLights = document.querySelectorAll('.status-light');
    
    // Add event listeners
    fetchButton.addEventListener("click", () => {
        console.log("Fetch button clicked!");
        fetchData();
    });
    
    // Allow Enter key to trigger search
    pokemonNameInput.addEventListener("keypress", (e) => {
        if (e.key === 'Enter') {
            fetchData();
        }
    });
    
    // Add status light animations
    function animateStatusLights() {
        statusLights.forEach((light, index) => {
            setTimeout(() => {
                light.style.opacity = '1';
                light.style.transform = 'scale(1.2)';
                setTimeout(() => {
                    light.style.opacity = '0.7';
                    light.style.transform = 'scale(1)';
                }, 200);
            }, index * 100);
        });
    }
    
    // Initialize status lights
    animateStatusLights();
    
    // Function to create type badges
    function createTypeBadge(typeName) {
        const badge = document.createElement('span');
        badge.className = `type-badge type-${typeName}`;
        badge.textContent = typeName.toUpperCase();
        return badge;
    }
    
    // Function to create ability items
    function createAbilityItem(ability, isHidden = false) {
        const abilityDiv = document.createElement('div');
        abilityDiv.className = `ability-item ${isHidden ? 'ability-hidden' : ''}`;
        abilityDiv.textContent = `${ability.name.replace('-', ' ').toUpperCase()}${isHidden ? ' (HIDDEN)' : ''}`;
        return abilityDiv;
    }
    
    // Function to create stat items
    function createStatItem(statName, statValue) {
        const statDiv = document.createElement('div');
        statDiv.className = 'stat-item';
        statDiv.innerHTML = `
            <span class="stat-name">${statName.toUpperCase()}</span>
            <span class="stat-value">${statValue}</span>
        `;
        return statDiv;
    }
    
    async function fetchData() {
        const errorElement = document.getElementById("error");
        const pokemonCard = document.getElementById("pokemonCard");
        const pokemonNameLabel = document.getElementById("pokemonName1");
        const pokemonID = document.getElementById("pokemonID");
        const pokemonHeight = document.getElementById("pokemonHeight");
        const pokemonWeight = document.getElementById("pokemonWeight");
        const imgElement = document.getElementById("pokemonSprite");
        const fetchButton = document.getElementById("fetchButton");
        
        // Get new element references
        const typesContainer = document.getElementById("pokemonTypes");
        const abilitiesContainer = document.getElementById("pokemonAbilities");
        const statsContainer = document.getElementById("pokemonStats");
        
        // Hide the card and error initially
        pokemonCard.style.display = "none";
        pokemonCard.classList.remove('show');
        errorElement.style.display = "none";
        
        // Clear previous data
        typesContainer.innerHTML = '';
        abilitiesContainer.innerHTML = '';
        statsContainer.innerHTML = '';
        
        // Show loading state
        const originalButtonText = fetchButton.textContent;
        fetchButton.textContent = "SEARCHING...";
        fetchButton.disabled = true;
        
        // Animate status lights during search
        animateStatusLights();
        
        try {
            const pokemonName = document.getElementById("pokemonName").value.toLowerCase();
            if (!pokemonName) {
                throw new Error("Please enter a Pokémon name.");
            }
            
            const response = await fetch(`https://pokeapi.co/api/v2/pokemon/${pokemonName}`);
            if (!response.ok) {
                throw new Error("Could not fetch resource. Pokémon may not exist.");
            }
            
            const data = await response.json();
            console.log("Fetched data:", data);
            
            // Populate basic card data
            pokemonNameLabel.textContent = `${data.name.toUpperCase()}`;
            pokemonID.textContent = `ID: #${String(data.id).padStart(3, '0')}`;
            pokemonHeight.textContent = `Height: ${data.height / 10}m`;
            pokemonWeight.textContent = `Weight: ${data.weight / 10}kg`;
            imgElement.src = data.sprites?.front_default || "";
            imgElement.style.display = "block";
            
            // Populate Types
            data.types.forEach(type => {
                const typeBadge = createTypeBadge(type.type.name);
                typesContainer.appendChild(typeBadge);
            });
            
            // Populate Abilities
            data.abilities.forEach(ability => {
                const abilityItem = createAbilityItem(ability.ability, ability.is_hidden);
                abilitiesContainer.appendChild(abilityItem);
            });
            
            // Populate Base Stats
            const statNames = {
                'hp': 'HP',
                'attack': 'ATK',
                'defense': 'DEF',
                'special-attack': 'SP.ATK',
                'special-defense': 'SP.DEF',
                'speed': 'SPEED'
            };
            
            data.stats.forEach(stat => {
                const statName = statNames[stat.stat.name] || stat.stat.name.toUpperCase();
                const statItem = createStatItem(statName, stat.base_stat);
                statsContainer.appendChild(statItem);
            });
            
            // Show the card with animation
            pokemonCard.style.display = "block";
            setTimeout(() => {
                pokemonCard.classList.add('show');
            }, 10);
            
            // Success animation for status lights
            statusLights.forEach((light, index) => {
                setTimeout(() => {
                    light.classList.add('green');
                    light.classList.remove('red', 'yellow');
                }, index * 200);
            });
            
        } catch (error) {
            console.error("Error:", error);
            errorElement.textContent = error.message;
            errorElement.style.display = "block";
            
            // Error animation for status lights
            statusLights.forEach((light, index) => {
                setTimeout(() => {
                    light.classList.add('red');
                    light.classList.remove('green', 'yellow');
                }, index * 100);
            });
        } finally {
            // Reset button state
            fetchButton.textContent = originalButtonText;
            fetchButton.disabled = false;
        }
    }
    
    // Add hover effects for control buttons
    const controlButtons = document.querySelectorAll('.control-button');
    controlButtons.forEach(button => {
        button.addEventListener('mouseenter', () => {
            button.style.transform = 'scale(1.1)';
        });
        
        button.addEventListener('mouseleave', () => {
            button.style.transform = 'scale(1)';
        });
        
        button.addEventListener('click', () => {
            button.style.transform = 'scale(0.95)';
            setTimeout(() => {
                button.style.transform = 'scale(1)';
            }, 150);
        });
    });
    
    // Add focus effect for input
    pokemonNameInput.addEventListener('focus', () => {
        // Animate status lights when input is focused
        animateStatusLights();
    });
});

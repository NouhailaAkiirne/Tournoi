// UNO Tournament Organizer - JavaScript Logic
class UnoTournamentOrganizer {
    constructor() {
        this.participants = [];
        this.teams = [];
        this.tournament = null;
        this.initializeEventListeners();
        this.updateParticipantCounter();
    }

    initializeEventListeners() {
        const participantInput = document.getElementById('participantInput');
        const generateBtn = document.getElementById('generateTournament');
        const clearBtn = document.getElementById('clearInput');
        const printBtn = document.getElementById('printTournament');
        const newTournamentBtn = document.getElementById('newTournament');
        const saveTournamentBtn = document.getElementById('saveTournament');
        const loadTournamentBtn = document.getElementById('loadTournament');
        const exportTournamentBtn = document.getElementById('exportTournament');
        const importTournamentBtn = document.getElementById('importTournament');
        const fileInput = document.getElementById('fileInput');
        const showNetworkBtn = document.getElementById('showNetworkInstructions');

        participantInput.addEventListener('input', () => this.updateParticipantCounter());
        generateBtn.addEventListener('click', () => this.generateTournament());
        clearBtn.addEventListener('click', () => this.clearInput());
        printBtn.addEventListener('click', () => this.printTournament());
        newTournamentBtn.addEventListener('click', () => this.newTournament());
        saveTournamentBtn.addEventListener('click', () => this.saveTournament());
        loadTournamentBtn.addEventListener('click', () => this.loadTournament());
        exportTournamentBtn.addEventListener('click', () => this.exportTournament());
        importTournamentBtn.addEventListener('click', () => this.importTournament());
        fileInput.addEventListener('change', (e) => this.handleFileImport(e));
        showNetworkBtn.addEventListener('click', () => this.showNetworkInstructions());

        // Check for saved tournament on startup
        this.checkForSavedTournament();
    }

    updateParticipantCounter() {
        const input = document.getElementById('participantInput').value.trim();
        const participants = this.parseParticipants(input);
        const count = participants.length;
        const counter = document.getElementById('participantCounter');
        
        counter.textContent = `${count} participant${count !== 1 ? 's' : ''}`;
        
        if (count > 0 && count < 4) {
            counter.style.color = '#e74c3c';
            counter.textContent += ' (minimum 4 requis)';
        } else if (count >= 4) {
            counter.style.color = '#27ae60';
            const teams = Math.floor(count / 4);
            const remaining = count % 4;
            counter.textContent += ` → ${teams} équipe${teams !== 1 ? 's' : ''} de 4`;
            if (remaining > 0) {
                counter.textContent += ` + ${remaining} remplaçant${remaining !== 1 ? 's' : ''}`;
            }
        } else {
            counter.style.color = '#7f8c8d';
        }
    }

    parseParticipants(input) {
        if (!input) return [];
        
        // Split by new lines or commas, then clean up
        return input
            .split(/[,\n]/)
            .map(name => name.trim())
            .filter(name => name.length > 0)
            .filter((name, index, arr) => arr.indexOf(name) === index); // Remove duplicates
    }

    shuffleArray(array) {
        const shuffled = [...array];
        for (let i = shuffled.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));
            [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
        }
        return shuffled;
    }

    createTeams(participants) {
        const shuffled = this.shuffleArray(participants);
        const teams = [];
        const teamNames = [
            'Équipe Rouge 🔴', 'Équipe Bleue 🔵', 'Équipe Verte 🟢', 'Équipe Jaune 🟡',
            'Équipe Violette 🟣', 'Équipe Orange 🟠', 'Équipe Rose 🌸', 'Équipe Turquoise 🟦'
        ];

        for (let i = 0; i < shuffled.length; i += 4) {
            const teamMembers = shuffled.slice(i, i + 4);
            if (teamMembers.length === 4) {
                teams.push({
                    name: teamNames[teams.length] || `Équipe ${teams.length + 1}`,
                    members: teamMembers,
                    id: teams.length + 1
                });
            }
        }

        // Handle remaining participants
        const remaining = shuffled.slice(teams.length * 4);
        if (remaining.length > 0) {
            this.substitutes = remaining;
        }

        return teams;
    }

    createTournamentStructure(teams) {
        if (teams.length < 1) return null;

        // Phase 1: Internal team matches (each team of 4 plays internally)
        const teamMatches = teams.map((team, index) => ({
            teamId: team.id,
            teamName: team.name,
            teamColor: this.getTeamColor(index),
            members: team.members,
            internalMatches: this.createInternalMatches(team.members, team.id),
            winner: null,
            completed: false
        }));

        // Phase 2: Winners tournament (will be created after phase 1)
        const winnersTournament = null;

        return {
            phase1: teamMatches,
            phase2: winnersTournament,
            currentPhase: 1
        };
    }

    createInternalMatches(members, teamId) {
        const eliminationRounds = [];
        let currentPlayers = [...members];
        let roundNumber = 1;

        // Create elimination rounds until only 1 player remains
        while (currentPlayers.length > 1) {
            const playersToEliminate = 1;
            
            eliminationRounds.push({
                round: roundNumber,
                roundName: this.getEliminationRoundName(roundNumber, currentPlayers.length),
                players: [...currentPlayers],
                eliminated: null,
                completed: false,
                id: `team${teamId}_elimination_r${roundNumber}`
            });

            roundNumber++;
            // Remove one player for next round (will be set when elimination happens)
            currentPlayers = currentPlayers.slice(0, currentPlayers.length - 1);
        }

        return eliminationRounds;
    }

    getEliminationRoundName(roundNumber, remainingPlayers) {
        switch (remainingPlayers) {
            case 4: return '🎮 1ère Élimination (4→3)';
            case 3: return '⚔️ 2ème Élimination (3→2)';
            case 2: return '🏆 Finale Équipe (2→1)';
            default: return `🎮 Élimination Round ${roundNumber}`;
        }
    }

    getTeamColor(index) {
        const colors = ['var(--norsys-primary)', 'var(--norsys-secondary)', 'var(--norsys-accent)', 'var(--success-green)'];
        return colors[index % colors.length];
    }

    createWinnersTournament(teamWinners) {
        if (teamWinners.length < 2) return null;

        const brackets = [];
        let currentRound = [...teamWinners];
        let roundNumber = 1;

        while (currentRound.length > 1) {
            const nextRound = [];
            const matches = [];

            for (let i = 0; i < currentRound.length; i += 2) {
                if (i + 1 < currentRound.length) {
                    matches.push({
                        id: `final_r${roundNumber}m${matches.length + 1}`,
                        player1: currentRound[i],
                        player2: currentRound[i + 1],
                        winner: null,
                        completed: false,
                        round: roundNumber
                    });
                    nextRound.push({ name: `Vainqueur Match ${matches.length}`, isPlaceholder: true });
                } else {
                    // Odd player gets a bye
                    nextRound.push(currentRound[i]);
                }
            }

            brackets.push({
                round: roundNumber,
                roundName: this.getFinalRoundName(roundNumber, teamWinners.length),
                matches: matches,
                completed: false
            });

            currentRound = nextRound;
            roundNumber++;
        }

        return brackets;
    }

    getFinalRoundName(roundNumber, totalWinners) {
        const rounds = Math.ceil(Math.log2(totalWinners));
        const remainingRounds = rounds - roundNumber + 1;

        switch (remainingRounds) {
            case 1: return '🏆 GRANDE FINALE';
            case 2: return '🥉 DEMI-FINALES';
            case 3: return '⚔️ QUARTS DE FINALE';
            default: return `🎮 ROUND ${roundNumber}`;
        }
    }

    getRoundName(roundNumber, totalTeams) {
        const rounds = Math.ceil(Math.log2(totalTeams));
        const remainingRounds = rounds - roundNumber + 1;

        switch (remainingRounds) {
            case 1: return '🏆 FINALE';
            case 2: return '🥉 DEMI-FINALES';
            case 3: return '⚔️ QUARTS DE FINALE';
            case 4: return '🎯 HUITIÈMES DE FINALE';
            default: return `🎮 ROUND ${roundNumber}`;
        }
    }

    generateTournament() {
        const input = document.getElementById('participantInput').value.trim();
        const participants = this.parseParticipants(input);

        if (participants.length < 4) {
            alert('⚠️ Il faut au moins 4 participants pour créer un tournoi !');
            return;
        }

        this.participants = participants;
        this.teams = this.createTeams(participants);
        this.tournament = this.createTournamentStructure(this.teams);

        this.displayTournament();
        
        // Auto-save the new tournament
        this.autoSaveEnabled = true;
        this.autoSave();
    }

    displayTournament() {
        const resultsSection = document.getElementById('resultsSection');
        const tournamentInfo = document.getElementById('tournamentInfo');
        const teamsContainer = document.getElementById('teamsContainer');
        const bracketsContainer = document.getElementById('bracketsContainer');

        // Show results section
        resultsSection.style.display = 'block';
        resultsSection.scrollIntoView({ behavior: 'smooth' });

        // Display tournament info
        const totalParticipants = this.participants.length;
        const activeTeams = this.teams.length;
        const substitutes = this.substitutes ? this.substitutes.length : 0;

        tournamentInfo.innerHTML = `
            <h3>📊 Résumé du Tournoi</h3>
            <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(200px, 1fr)); gap: 15px; margin-top: 15px;">
                <div><strong>${totalParticipants}</strong> Participants</div>
                <div><strong>${activeTeams}</strong> Équipes actives</div>
                ${substitutes > 0 ? `<div><strong>${substitutes}</strong> Remplaçant${substitutes !== 1 ? 's' : ''}</div>` : ''}
                <div><strong>${this.tournament ? this.tournament.length : 0}</strong> Round${this.tournament && this.tournament.length !== 1 ? 's' : ''}</div>
            </div>
        `;

        // Display teams
        this.displayTeams(teamsContainer);

        // Display tournament phases
        if (this.tournament) {
            this.displayTournamentPhases();
        }

        // Display substitutes if any
        if (this.substitutes && this.substitutes.length > 0) {
            this.displaySubstitutes(teamsContainer);
        }
    }

    displayTeams(container) {
        container.innerHTML = '<h3 style="text-align: center; margin-bottom: 20px; color: var(--uno-dark);">👥 Équipes Formées</h3>';
        
        this.teams.forEach((team, index) => {
            const teamCard = document.createElement('div');
            teamCard.className = 'team-card';
            teamCard.innerHTML = `
                <div class="team-name">${team.name}</div>
                <ul class="team-members">
                    ${team.members.map(member => `<li>${member}</li>`).join('')}
                </ul>
            `;
            container.appendChild(teamCard);
        });
    }

    displaySubstitutes(container) {
        if (!this.substitutes || this.substitutes.length === 0) return;

        const substitutesCard = document.createElement('div');
        substitutesCard.className = 'team-card';
        substitutesCard.style.borderLeftColor = '#95a5a6';
        substitutesCard.innerHTML = `
            <div class="team-name">🔄 Remplaçants</div>
            <ul class="team-members">
                ${this.substitutes.map(member => `<li>${member}</li>`).join('')}
            </ul>
        `;
        container.appendChild(substitutesCard);
    }

    displayTournamentPhases() {
        const phaseContainer = document.getElementById('phaseContainer');
        
        if (this.tournament.currentPhase === 1) {
            this.displayTeamMatches();
        } else if (this.tournament.currentPhase === 2) {
            this.displayWinnersTournament();
        }
    }

    displayTeamMatches() {
        const container = document.getElementById('teamMatchesContainer');
        container.innerHTML = `
            <h3 style="text-align: center; margin-bottom: 30px; color: var(--norsys-dark);">
                � PHASE 1: Matchs Internes des Équipes
            </h3>
            <p style="text-align: center; margin-bottom: 30px; color: var(--norsys-dark); font-style: italic;">
                Chaque équipe de 4 joue en interne pour déterminer son représentant
            </p>
        `;

        this.tournament.phase1.forEach((teamData, index) => {
            const teamDiv = document.createElement('div');
            teamDiv.className = 'team-tournament-section';
            teamDiv.style.marginBottom = '40px';
            teamDiv.style.padding = '25px';
            teamDiv.style.background = 'var(--norsys-white)';
            teamDiv.style.borderRadius = '20px';
            teamDiv.style.boxShadow = 'var(--shadow)';
            teamDiv.style.borderLeft = `5px solid ${teamData.teamColor}`;

            const headerHtml = `
                <div style="text-align: center; margin-bottom: 25px;">
                    <h4 style="color: var(--norsys-dark); font-size: 1.4rem; margin-bottom: 10px;">
                        ${teamData.teamName}
                    </h4>
                    <div style="display: flex; justify-content: center; gap: 15px; flex-wrap: wrap;">
                        ${teamData.members.map(member => 
                            `<span style="background: ${teamData.teamColor}; color: white; padding: 5px 12px; border-radius: 15px; font-size: 0.9rem;">
                                ${member}
                            </span>`
                        ).join('')}
                    </div>
                    ${teamData.completed ? 
                        `<div style="margin-top: 15px; color: var(--success-green); font-weight: 600;">
                            🏆 Vainqueur: ${teamData.winner}
                        </div>` : 
                        '<div style="margin-top: 15px; color: var(--warning-orange); font-weight: 600;">⏳ En cours...</div>'
                    }
                </div>
            `;

            const eliminationHtml = teamData.internalMatches.map(round => {
                const playersHtml = round.players.map(player => `
                    <div class="player-card ${round.eliminated === player ? 'eliminated' : ''} ${round.completed && round.eliminated !== player ? 'survivor' : ''}" 
                         onclick="tournamentOrganizer.selectPlayerToEliminate('${round.id}', '${player}')"
                         style="cursor: ${round.completed ? 'default' : 'pointer'};">
                        <span class="player-name">${player}</span>
                        ${round.eliminated === player ? '<span class="elimination-mark">❌ Éliminé</span>' : ''}
                        ${round.completed && round.eliminated !== player ? '<span class="survivor-mark">✅ Qualifié</span>' : ''}
                    </div>
                `).join('');

                return `
                    <div class="elimination-round" style="margin-bottom: 25px;">
                        <div class="bracket-title" style="font-size: 1.1rem; padding: 10px;">
                            ${round.roundName}
                        </div>
                        <div class="players-grid" style="display: grid; grid-template-columns: repeat(auto-fit, minmax(200px, 1fr)); gap: 15px; margin-bottom: 15px;">
                            ${playersHtml}
                        </div>
                        ${round.completed ? 
                            `<div class="elimination-result" style="text-align: center; color: var(--error-red); font-weight: 600;">
                                🚫 ${round.eliminated} a été éliminé(e)
                            </div>` : 
                            `<div class="elimination-controls" style="text-align: center;">
                                <p style="margin-bottom: 10px; color: var(--norsys-dark); font-style: italic;">
                                    Cliquez sur le joueur à éliminer
                                </p>
                                <button class="btn btn-success" onclick="tournamentOrganizer.confirmElimination('${round.id}')" 
                                        ${!round.eliminated ? 'disabled' : ''}>
                                    ✅ Confirmer l'élimination
                                </button>
                            </div>`
                        }
                    </div>
                `;
            }).join('');

            teamDiv.innerHTML = headerHtml + eliminationHtml;
            container.appendChild(teamDiv);
        });

        // Add phase control
        this.addPhaseControls(container);
    }

    displayWinnersTournament() {
        const container = document.getElementById('winnersTournamentContainer');
        container.style.display = 'block';
        
        container.innerHTML = `
            <h3 style="text-align: center; margin-bottom: 30px; color: var(--norsys-dark);">
                🏆 PHASE 2: Tournoi des Vainqueurs
            </h3>
            <p style="text-align: center; margin-bottom: 30px; color: var(--norsys-dark); font-style: italic;">
                Les vainqueurs de chaque équipe s'affrontent pour le titre de champion !
            </p>
        `;

        if (this.tournament.phase2) {
            this.tournament.phase2.forEach(round => {
                const roundDiv = document.createElement('div');
                roundDiv.className = 'bracket-round';
                
                const matchesHtml = round.matches.map((match) => {
                    const player1Name = match.player1.name || match.player1;
                    const player2Name = match.player2.name || match.player2;
                    
                    return `
                        <div class="match-card ${match.completed ? 'match-completed' : ''}" data-match-id="${match.id}">
                            <div class="match-teams">
                                <span class="match-team ${match.winner === 'player1' ? 'winner' : ''}" 
                                      onclick="tournamentOrganizer.selectFinalWinner('${match.id}', 'player1')">
                                    ${player1Name}
                                </span>
                                <span class="vs">VS</span>
                                <span class="match-team ${match.winner === 'player2' ? 'winner' : ''}" 
                                      onclick="tournamentOrganizer.selectFinalWinner('${match.id}', 'player2')">
                                    ${player2Name}
                                </span>
                            </div>
                            ${match.completed ? 
                                `<div class="match-winner-display">
                                    🏆 Vainqueur: ${match.winner === 'player1' ? player1Name : player2Name}
                                </div>` : 
                                `<div class="match-controls">
                                    <button class="btn btn-success" onclick="tournamentOrganizer.confirmFinalMatch('${match.id}')">
                                        ✅ Confirmer le match
                                    </button>
                                </div>`
                            }
                        </div>
                    `;
                }).join('');
                
                roundDiv.innerHTML = `
                    <div class="bracket-title">${round.roundName}</div>
                    <div class="bracket-matches">
                        ${matchesHtml}
                    </div>
                `;
                
                container.appendChild(roundDiv);
            });
        }
    }

    clearInput() {
        if (this.tournament && !confirm('⚠️ Voulez-vous vraiment effacer ? Le tournoi en cours sera perdu !')) {
            return;
        }
        
        document.getElementById('participantInput').value = '';
        this.updateParticipantCounter();
        document.getElementById('resultsSection').style.display = 'none';
        
        // Clear tournament data
        this.participants = [];
        this.teams = [];
        this.tournament = null;
        this.substitutes = [];
        
        // Clear saved data
        this.clearSavedTournament();
    }

    newTournament() {
        if (this.tournament && confirm('⚠️ Voulez-vous vraiment créer un nouveau tournoi ? La sauvegarde actuelle sera supprimée.')) {
            this.clearSavedTournament();
        }
        this.clearInput();
        document.getElementById('participantInput').focus();
    }

    printTournament() {
        window.print();
    }

    selectPlayerToEliminate(roundId, player) {
        const round = this.findEliminationRound(roundId);
        if (!round || round.completed) return;

        round.eliminated = player;
        this.displayTeamMatches();
    }

    confirmElimination(roundId) {
        const round = this.findEliminationRound(roundId);
        if (!round || !round.eliminated) {
            alert('⚠️ Veuillez d\'abord sélectionner le joueur à éliminer !');
            return;
        }

        round.completed = true;
        this.processElimination(round);
        this.displayTeamMatches();
        this.checkPhase1Completion();
        this.autoSave(); // Auto-save after each elimination
    }

    selectFinalWinner(matchId, winner) {
        const match = this.findFinalMatch(matchId);
        if (!match || match.completed) return;

        match.winner = winner;
        this.updateMatchDisplay(matchId);
    }

    confirmFinalMatch(matchId) {
        const match = this.findFinalMatch(matchId);
        if (!match || !match.winner) {
            alert('⚠️ Veuillez d\'abord sélectionner le vainqueur du match !');
            return;
        }

        match.completed = true;
        this.advanceFinalWinner(match);
        this.displayWinnersTournament();
        this.checkFinalTournamentCompletion();
        this.autoSave(); // Auto-save after each final match
    }

    findEliminationRound(roundId) {
        for (let teamData of this.tournament.phase1) {
            for (let round of teamData.internalMatches) {
                if (round.id === roundId) {
                    return round;
                }
            }
        }
        return null;
    }

    findFinalMatch(matchId) {
        if (!this.tournament.phase2) return null;
        
        for (let round of this.tournament.phase2) {
            for (let match of round.matches) {
                if (match.id === matchId) {
                    return match;
                }
            }
        }
        return null;
    }

    updateMatchDisplay(matchId) {
        const matchCard = document.querySelector(`[data-match-id="${matchId}"]`);
        if (!matchCard) return;

        const match = this.findMatch(matchId);
        const teams = matchCard.querySelectorAll('.match-team');
        
        teams.forEach((team, index) => {
            team.classList.remove('winner');
            if ((index === 0 && match.winner === 'team1') || 
                (index === 1 && match.winner === 'team2')) {
                team.classList.add('winner');
            }
        });
    }

    processElimination(completedRound) {
        const teamData = this.getTeamDataFromRound(completedRound.id);
        
        // Remove eliminated player from next rounds
        const remainingPlayers = completedRound.players.filter(player => player !== completedRound.eliminated);
        
        // Update next round with remaining players
        const nextRoundIndex = completedRound.round;
        const nextRound = teamData.internalMatches[nextRoundIndex];
        
        if (nextRound) {
            nextRound.players = remainingPlayers;
        } else {
            // This was the final elimination - set team winner
            if (remainingPlayers.length === 1) {
                teamData.winner = remainingPlayers[0];
                teamData.completed = true;
            }
        }
    }

    getTeamDataFromRound(roundId) {
        for (let teamData of this.tournament.phase1) {
            for (let round of teamData.internalMatches) {
                if (round.id === roundId) {
                    return teamData;
                }
            }
        }
        return null;
    }

    advanceFinalWinner(completedMatch) {
        const winnerName = completedMatch.winner === 'player1' ? completedMatch.player1 : completedMatch.player2;
        const currentRound = completedMatch.round;
        
        // Find next round
        const nextRound = this.tournament.phase2.find(round => round.round === currentRound + 1);
        if (!nextRound) return; // This was the final

        // Find the match in next round that needs this winner
        const currentRoundData = this.tournament.phase2.find(round => round.round === currentRound);
        const matchIndex = Math.floor(currentRoundData.matches.indexOf(completedMatch) / 2);
        const nextMatch = nextRound.matches[matchIndex];
        
        if (nextMatch) {
            const positionInRound = currentRoundData.matches.indexOf(completedMatch);
            if (positionInRound % 2 === 0) {
                nextMatch.player1 = winnerName;
            } else {
                nextMatch.player2 = winnerName;
            }
        }
    }



    checkPhase1Completion() {
        const allTeamsCompleted = this.tournament.phase1.every(team => team.completed);
        
        if (allTeamsCompleted) {
            // Create phase 2 with team winners
            const teamWinners = this.tournament.phase1.map(team => team.winner);
            this.tournament.phase2 = this.createWinnersTournament(teamWinners);
            this.tournament.currentPhase = 2;
            
            // Show transition message
            this.showPhaseTransition();
        }
    }

    checkFinalTournamentCompletion() {
        if (!this.tournament.phase2) return;
        
        const finalRound = this.tournament.phase2[this.tournament.phase2.length - 1];
        const finalMatch = finalRound.matches[0];
        
        if (finalMatch && finalMatch.completed) {
            const championName = finalMatch.winner === 'player1' ? finalMatch.player1 : finalMatch.player2;
            const championTeam = this.findOriginalTeam(championName);
            this.displayFinalChampion(championName, championTeam);
        }
    }

    findOriginalTeam(playerName) {
        for (let team of this.teams) {
            if (team.members.includes(playerName)) {
                return team;
            }
        }
        return null;
    }

    displayFinalChampion(championName, championTeam) {
        const container = document.getElementById('winnersTournamentContainer');
        const championDiv = document.createElement('div');
        championDiv.className = 'champion-announcement';
        championDiv.innerHTML = `
            <div style="background: var(--gradient-primary); color: white; padding: 30px; border-radius: 20px; text-align: center; margin: 30px 0; animation: pulse 2s infinite;">
                <h2 style="font-size: 2.5rem; margin-bottom: 15px;">🏆 CHAMPION DU TOURNOI UNO ! 🏆</h2>
                <h3 style="font-size: 2rem; color: #f1c40f;">${championName}</h3>
                <p style="margin-top: 15px; font-size: 1.2rem;">Vainqueur de l'équipe : <strong>${championTeam ? championTeam.name : 'Équipe inconnue'}</strong></p>
                ${championTeam ? `
                    <div style="margin-top: 20px; font-size: 1rem;">
                        <p>Membres de l'équipe d'origine :</p>
                        <div style="display: flex; justify-content: center; gap: 10px; flex-wrap: wrap; margin-top: 10px;">
                            ${championTeam.members.map(member => 
                                `<span style="background: ${member === championName ? 'var(--warning-orange)' : 'rgba(255,255,255,0.2)'}; 
                                               padding: 5px 12px; border-radius: 15px; font-size: 0.9rem;">
                                    ${member === championName ? '👑 ' + member : member}
                                </span>`
                            ).join('')}
                        </div>
                    </div>
                ` : ''}
                <p style="margin-top: 20px; font-size: 1.1rem;">🎉 Félicitations Campus Norsys Agadir ! 🎉</p>
            </div>
        `;
        container.appendChild(championDiv);
    }

    showPhaseTransition() {
        const container = document.getElementById('teamMatchesContainer');
        const transitionDiv = document.createElement('div');
        transitionDiv.innerHTML = `
            <div style="background: var(--gradient-secondary); color: white; padding: 25px; border-radius: 20px; text-align: center; margin: 30px 0;">
                <h3 style="font-size: 1.8rem; margin-bottom: 15px;">� PHASE 1 TERMINÉE ! 🎉</h3>
                <p style="font-size: 1.2rem; margin-bottom: 20px;">
                    Tous les vainqueurs d'équipes sont déterminés !
                </p>
                <div style="margin: 20px 0;">
                    ${this.tournament.phase1.map(team => 
                        `<div style="margin: 8px 0;">
                            <strong>${team.teamName}:</strong> 🏆 ${team.winner}
                        </div>`
                    ).join('')}
                </div>
                <button class="btn btn-accent" onclick="tournamentOrganizer.startPhase2()" style="margin-top: 15px; font-size: 1.1rem;">
                    🚀 Commencer la Phase 2 - Tournoi des Vainqueurs
                </button>
            </div>
        `;
        container.appendChild(transitionDiv);
    }

    startPhase2() {
        document.getElementById('teamMatchesContainer').style.display = 'none';
        this.displayWinnersTournament();
    }

    addPhaseControls(container) {
        const controlsDiv = document.createElement('div');
        controlsDiv.className = 'tournament-controls';
        controlsDiv.innerHTML = `
            <div style="text-align: center; margin: 30px 0; padding: 20px; background: var(--norsys-light); border-radius: 15px;">
                <h4 style="color: var(--norsys-dark); margin-bottom: 15px;">🎮 Instructions</h4>
                <p style="color: var(--norsys-dark); margin-bottom: 15px;">
                    Chaque équipe de 4 joue en interne. Cliquez sur un joueur pour le sélectionner comme vainqueur, puis confirmez le match.
                </p>
                <p style="color: var(--norsys-dark); margin-bottom: 15px;">
                    Une fois tous les vainqueurs d'équipes déterminés, la Phase 2 commencera automatiquement !
                </p>
                <button class="btn btn-secondary" onclick="tournamentOrganizer.resetTournament()">
                    🔄 Recommencer le tournoi
                </button>
            </div>
        `;
        container.appendChild(controlsDiv);
    }

    resetTournament() {
        if (confirm('⚠️ Êtes-vous sûr de vouloir recommencer le tournoi ? Tous les résultats seront perdus.')) {
            // Reset phase 1
            this.tournament.phase1.forEach(teamData => {
                teamData.winner = null;
                teamData.completed = false;
                teamData.internalMatches.forEach(round => {
                    round.matches.forEach(match => {
                        match.winner = null;
                        match.completed = false;
                        // Reset to original players
                        const originalMembers = teamData.members;
                        if (match.player1.includes('Vainqueur')) {
                            // Reset advanced players back to original
                            this.resetInternalMatchesToOriginal(teamData);
                        }
                    });
                });
            });

            // Reset phase 2
            this.tournament.phase2 = null;
            this.tournament.currentPhase = 1;

            // Hide phase 2 and show phase 1
            document.getElementById('winnersTournamentContainer').style.display = 'none';
            document.getElementById('teamMatchesContainer').style.display = 'block';

            // Redisplay
            this.displayTournamentPhases();
        }
    }

    resetInternalMatchesToOriginal(teamData) {
        // Recreate internal matches from scratch
        teamData.internalMatches = this.createInternalMatches(teamData.members, teamData.teamId);
    }

    // Sauvegarde et chargement du tournoi
    saveTournament() {
        if (!this.tournament) {
            alert('⚠️ Aucun tournoi à sauvegarder !');
            return;
        }

        const tournamentData = {
            participants: this.participants,
            teams: this.teams,
            tournament: this.tournament,
            substitutes: this.substitutes,
            timestamp: new Date().toISOString(),
            version: '1.0'
        };

        try {
            localStorage.setItem('norsys_uno_tournament', JSON.stringify(tournamentData));
            this.showNotification('✅ Tournoi sauvegardé avec succès !', 'success');
            this.autoSaveEnabled = true;
        } catch (error) {
            this.showNotification('❌ Erreur lors de la sauvegarde', 'error');
            console.error('Erreur sauvegarde:', error);
        }
    }

    loadTournament() {
        try {
            const savedData = localStorage.getItem('norsys_uno_tournament');
            if (!savedData) {
                alert('⚠️ Aucun tournoi sauvegardé trouvé !');
                return;
            }

            const tournamentData = JSON.parse(savedData);
            
            // Restore tournament data
            this.participants = tournamentData.participants;
            this.teams = tournamentData.teams;
            this.tournament = tournamentData.tournament;
            this.substitutes = tournamentData.substitutes;

            // Update UI
            document.getElementById('participantInput').value = this.participants.join('\n');
            this.updateParticipantCounter();
            this.displayTournament();

            this.showNotification('✅ Tournoi chargé avec succès !', 'success');
            this.autoSaveEnabled = true;

            // Hide load button, show save button
            document.getElementById('loadTournament').style.display = 'none';

        } catch (error) {
            this.showNotification('❌ Erreur lors du chargement', 'error');
            console.error('Erreur chargement:', error);
        }
    }

    checkForSavedTournament() {
        const savedData = localStorage.getItem('norsys_uno_tournament');
        if (savedData) {
            try {
                const tournamentData = JSON.parse(savedData);
                if (tournamentData.version) {
                    // Auto-restore the tournament
                    this.participants = tournamentData.participants;
                    this.teams = tournamentData.teams;
                    this.tournament = tournamentData.tournament;
                    this.substitutes = tournamentData.substitutes;

                    // Update UI
                    document.getElementById('participantInput').value = this.participants.join('\n');
                    this.updateParticipantCounter();
                    this.displayTournament();

                    this.autoSaveEnabled = true;

                    // Show notification
                    const timestamp = new Date(tournamentData.timestamp).toLocaleString('fr-FR');
                    this.showNotification(`✅ Tournoi restauré automatiquement (${timestamp})`, 'success');
                    
                    // Hide the load button since we auto-loaded
                    document.getElementById('loadTournament').style.display = 'none';
                }
            } catch (error) {
                console.error('Erreur lecture sauvegarde:', error);
                // Show load button as fallback
                const loadBtn = document.getElementById('loadTournament');
                loadBtn.style.display = 'inline-block';
            }
        }
    }

    autoSave() {
        if (this.autoSaveEnabled && this.tournament) {
            const tournamentData = {
                participants: this.participants,
                teams: this.teams,
                tournament: this.tournament,
                substitutes: this.substitutes,
                timestamp: new Date().toISOString(),
                version: '1.0'
            };

            try {
                localStorage.setItem('norsys_uno_tournament', JSON.stringify(tournamentData));
                console.log('Auto-sauvegarde effectuée');
            } catch (error) {
                console.error('Erreur auto-sauvegarde:', error);
            }
        }
    }

    showNotification(message, type = 'info') {
        // Create notification element
        const notification = document.createElement('div');
        notification.className = `notification notification-${type}`;
        notification.innerHTML = `
            <div class="notification-content">
                <span>${message}</span>
                <button class="notification-close" onclick="this.parentElement.parentElement.remove()">×</button>
            </div>
        `;

        // Add to page
        document.body.appendChild(notification);

        // Auto remove after 5 seconds
        setTimeout(() => {
            if (notification.parentElement) {
                notification.remove();
            }
        }, 5000);
    }

    clearSavedTournament() {
        localStorage.removeItem('norsys_uno_tournament');
        this.autoSaveEnabled = false;
        document.getElementById('loadTournament').style.display = 'none';
        console.log('Sauvegarde supprimée');
    }

    // Export/Import pour partage
    exportTournament() {
        if (!this.tournament) {
            alert('⚠️ Aucun tournoi à exporter !');
            return;
        }

        const tournamentData = {
            participants: this.participants,
            teams: this.teams,
            tournament: this.tournament,
            substitutes: this.substitutes,
            timestamp: new Date().toISOString(),
            version: '1.0',
            exportedBy: 'Norsys UNO Tournament Organizer'
        };

        const dataStr = JSON.stringify(tournamentData, null, 2);
        const dataBlob = new Blob([dataStr], {type: 'application/json'});
        const url = URL.createObjectURL(dataBlob);
        
        const link = document.createElement('a');
        link.href = url;
        link.download = `tournoi-uno-norsys-${new Date().toISOString().split('T')[0]}.json`;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        URL.revokeObjectURL(url);

        this.showNotification('📤 Tournoi exporté avec succès !', 'success');
    }

    importTournament() {
        document.getElementById('fileInput').click();
    }

    handleFileImport(event) {
        const file = event.target.files[0];
        if (!file) return;

        const reader = new FileReader();
        reader.onload = (e) => {
            try {
                const tournamentData = JSON.parse(e.target.result);
                
                // Validation basique
                if (!tournamentData.version || !tournamentData.participants || !tournamentData.tournament) {
                    throw new Error('Fichier de tournoi invalide');
                }

                // Restore tournament data
                this.participants = tournamentData.participants;
                this.teams = tournamentData.teams;
                this.tournament = tournamentData.tournament;
                this.substitutes = tournamentData.substitutes || [];

                // Update UI
                document.getElementById('participantInput').value = this.participants.join('\n');
                this.updateParticipantCounter();
                this.displayTournament();

                this.autoSaveEnabled = true;
                this.autoSave(); // Save to local storage too

                const timestamp = new Date(tournamentData.timestamp).toLocaleString('fr-FR');
                this.showNotification(`📥 Tournoi importé avec succès ! (${timestamp})`, 'success');

            } catch (error) {
                this.showNotification('❌ Erreur lors de l\'importation du fichier', 'error');
                console.error('Erreur import:', error);
            }
        };
        reader.readAsText(file);
        
        // Reset file input
        event.target.value = '';
    }

    showNetworkInstructions() {
        const modal = document.createElement('div');
        modal.className = 'network-modal';
        modal.innerHTML = `
            <div class="network-modal-content">
                <div class="network-modal-header">
                    <h2>🌐 Instructions pour Partage Réseau</h2>
                    <button class="network-modal-close" onclick="this.parentElement.parentElement.parentElement.remove()">×</button>
                </div>
                <div class="network-modal-body">
                    <h3>📡 Option 1: Serveur HTTP Simple (Recommandé)</h3>
                    <div class="instruction-step">
                        <p><strong>1. Ouvrir un terminal/invite de commande dans le dossier du tournoi</strong></p>
                        <code>cd d:\\Tournois</code>
                    </div>
                    <div class="instruction-step">
                        <p><strong>2. Démarrer un serveur web simple:</strong></p>
                        <code>python -m http.server 8000</code>
                        <p style="font-size: 0.9rem; color: #666;">Ou avec Node.js: <code>npx http-server -p 8000</code></p>
                    </div>
                    <div class="instruction-step">
                        <p><strong>3. Trouver votre adresse IP:</strong></p>
                        <code>ipconfig</code> (Windows) ou <code>ifconfig</code> (Mac/Linux)
                    </div>
                    <div class="instruction-step">
                        <p><strong>4. Partager l'adresse:</strong></p>
                        <code>http://[VOTRE_IP]:8000</code>
                        <p style="font-size: 0.9rem; color: #666;">Exemple: http://192.168.1.100:8000</p>
                    </div>

                    <h3>📱 Option 2: Partage de Fichier</h3>
                    <div class="instruction-step">
                        <p><strong>1. Exporter le tournoi</strong> (bouton "📤 Exporter")</p>
                        <p><strong>2. Partager le fichier .json</strong> via email/chat/clé USB</p>
                        <p><strong>3. Les autres importent</strong> le fichier (bouton "📥 Importer")</p>
                    </div>

                    <h3>☁️ Option 3: Hébergement Gratuit</h3>
                    <div class="instruction-step">
                        <p><strong>GitHub Pages, Netlify, ou Vercel</strong></p>
                        <p>Upload des fichiers sur une plateforme gratuite pour accès internet complet</p>
                    </div>

                    <div class="network-tips">
                        <h4>💡 Conseils:</h4>
                        <ul>
                            <li>Tous les utilisateurs doivent être sur le <strong>même réseau WiFi</strong></li>
                            <li>Seul l'organisateur peut modifier le tournoi</li>
                            <li>Les autres peuvent <strong>suivre en temps réel</strong> en rafraîchissant</li>
                            <li>Utilisez <strong>Export/Import</strong> pour synchroniser les modifications</li>
                        </ul>
                    </div>
                </div>
                <div class="network-modal-footer">
                    <button class="btn btn-primary" onclick="this.parentElement.parentElement.parentElement.remove()">
                        ✅ Compris !
                    </button>
                </div>
            </div>
        `;
        
        document.body.appendChild(modal);
    }
}

// Initialize the tournament organizer when the page loads
let tournamentOrganizer;
document.addEventListener('DOMContentLoaded', () => {
    tournamentOrganizer = new UnoTournamentOrganizer();
    tournamentOrganizer.autoSaveEnabled = false; // Will be enabled after first save
    
    // Add some fun effects
    addVisualEffects();
});

function addVisualEffects() {
    // Add floating particles effect
    createFloatingParticles();
    
    // Add smooth scroll behavior
    document.documentElement.style.scrollBehavior = 'smooth';
}

function createFloatingParticles() {
    const colors = ['#2196F3', '#1976D2', '#64B5F6', '#E3F2FD'];
    const container = document.body;
    
    for (let i = 0; i < 20; i++) {
        const particle = document.createElement('div');
        particle.style.cssText = `
            position: absolute;
            width: 10px;
            height: 10px;
            background: ${colors[Math.floor(Math.random() * colors.length)]};
            border-radius: 50%;
            opacity: 0.6;
            animation: float ${5 + Math.random() * 10}s infinite linear;
            left: ${Math.random() * 100}vw;
            top: ${Math.random() * 100}vh;
            pointer-events: none;
            z-index: -1;
        `;
        container.appendChild(particle);
    }
    
    // Add CSS animation for floating particles
    const style = document.createElement('style');
    style.textContent = `
        @keyframes float {
            0% {
                transform: translateY(100vh) rotate(0deg);
                opacity: 0;
            }
            10% {
                opacity: 0.6;
            }
            90% {
                opacity: 0.6;
            }
            100% {
                transform: translateY(-100vh) rotate(360deg);
                opacity: 0;
            }
        }
    `;
    document.head.appendChild(style);
}

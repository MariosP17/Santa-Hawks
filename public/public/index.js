import {database,ref,get, set, update, remove,auth,provider,signInWithPopup,signOut,onAuthStateChanged,signInWithEmailAndPassword } from './firebase.js';

export async function fetchPlayers() {
    try {
        const playersRef = ref(database, "players"); // Reference to "players" path
        const snapshot = await get(playersRef);

        if (snapshot.exists()) {
            return snapshot.val();  // Return the data if it exists
        } else {
            return null;  // Return null if no data is found
        }
    } catch (error) {
        alert("Error fetching players:", error);
        throw error;  // You can throw the error to handle it outside the function
    }
}
export function extractSeason(str) {
  str = String(str);
  // Match YYYY-YYYY
  let match = str.match(/(\d{4})-(\d{4})/);
  if (match) {
    return [parseInt(match[1]), parseInt(match[2])];
  }

  // Match single year YYYY
  match = str.match(/(\d{4})/);
  if (match) {
    const year = parseInt(match[1]);
    return [year, year]; // or [year, year+1] if you want to treat Cup 2026 as 2026-2027
  }

  return null;
}

export function sortBySeason(arr) {
  return arr.sort((a, b) => {
    const seasonA = extractSeason(a);
    const seasonB = extractSeason(b);

    if (!seasonA || !seasonB) return 0;

    if (seasonA[0] !== seasonB[0]) return seasonA[0] - seasonB[0];
    return seasonA[1] - seasonB[1];
  });
}


export async function fetchSeasons(dropid, newselect = null) {
    try {
        const playersRef = ref(database, "players"); // Reference to "players" path
        const snapshot = await get(playersRef);

        if (snapshot.exists()) {
            const players = snapshot.val();
            const seasonSet = new Set();

            // Loop through each player
            Object.entries(players).forEach(([_, playerData]) => {
                if (playerData.stats) {
                    const stats = playerData.stats;
                    // Add each season to the set
                    for (const season in stats) {
                    seasonSet.add(season);
                    }
                }
            }); 
            const seasonsList = sortBySeason(Array.from(seasonSet)).reverse();
            // Convert set to array if needed
            seasonsList.forEach((season) => {
                const option = document.createElement('option');
                option.value = season;
                option.textContent = season;
                document.getElementById(dropid).appendChild(option);
            });
            if (newselect){
            document.getElementById(dropid).value = newselect; // Reset selection
            }
            return seasonsList;  // Return the data if it exists
        } else {
            return null;  // Return null if no data is found
        }
    } catch (error) {
        alert("Error fetching seasons:", error);
        throw error;  // You can throw the error to handle it outside the function
    }
}

export async function fetchMatches() {
    try {
        const matchesRef = ref(database, "matches"); // Reference to "matches" path
        const snapshot = await get(matchesRef);

        if (snapshot.exists()) {
            return snapshot.val();  // Return the data if it exists
        } else {
            return null;  // Return null if no data is found
        }
    } catch (error) {
        alert("Error fetching matches:", error);
        throw error;  // You can throw the error to handle it outside the function
    }
}
function infoToWord(state){
    switch(state){
        case "started":
            return "Started 1st Half";
        case "halftime":
            return "Halftime";
        case "afterhalftime":
            return "Started 2nd Half";
        case "finished":
            return "Finished";
        default:
            return "Not Started";
    }
}
export async function showStatus(isAdmin) {
    let container = undefined;
    const info = await getInfo();
    if (isAdmin){
        container = document.getElementById("live-match-status");
    }
    else{
        container = document.getElementById("mod-live-match-status");
    }
    if (info.state && (info.state == "started" || info.state == "halftime" || info.state == "afterhalftime") && info.startedTime){

        let timezoneOffset = new Date().getTimezoneOffset();
        let greekoffset = getGreekOffset();
        let adjustedTime = new Date(new Date(info.startedTime).getTime() + (greekoffset - timezoneOffset) * 60 * 1000);
        const DateLoc = adjustedTime.toLocaleString('sv-SE', {
        year: 'numeric',
        month: '2-digit',
        day: '2-digit',
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit',
        hour12: false,
        }).replace(" ","T");
        const splitted = DateLoc.split("T");
        const date = splitted[0];
        const day = date.split("-")[2];
        const month = date.split("-")[1];
        const year = date.split("-")[0];
        const time = splitted[1];
        container.visibility = "visible";
        container.display = "block";
        container.innerHTML = `<h3>Current State: ${infoToWord(info.state)} on ${day}/${month}/${year} ${time}</h3>`;
    }
    else if (info.state && info.state == "finished" && info.finishedTime){
        let timezoneOffset = new Date().getTimezoneOffset();
        let greekoffset = getGreekOffset();
        let adjustedTime = new Date(new Date(info.finishedTime).getTime() + (greekoffset - timezoneOffset) * 60 * 1000);
        const DateLoc = adjustedTime.toLocaleString('sv-SE', {
        year: 'numeric',
        month: '2-digit',
        day: '2-digit',
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit',
        hour12: false,
        }).replace(" ","T");
        const splitted = DateLoc.split("T");
        const date = splitted[0];
        const day = date.split("-")[2];
        const month = date.split("-")[1];
        const year = date.split("-")[0];
        const time = splitted[1];
        container.visibility = "visible";
        container.display = "block";
        container.innerHTML = `<h3>Current State: ${infoToWord(info.state)} on ${day}/${month}/${year} ${time}</h3>`;
    }
    else{
        container.visibility = "hidden";
        container.display = "none";
        container.innerHTML = "";
    }
}
export async function grantAcess(username, password) {
    try{
        await signInWithEmailAndPassword(auth,`${username}@santahawks.gr`, password);
            const container = document.getElementById("admin-container"); // Update with your actual container ID
            const modcontainer = document.getElementById("mod-container"); // Update with your actual container ID
            const logincontainer = document.getElementById("login-box"); // Update with your actual container ID
            const button = document.getElementById("logout-button"); // Update with your actual container ID
            if (await isAdmin(auth.currentUser.uid)){
                if (container && logincontainer && button) {
                    container.style.visibility = "visible";
                    container.style.display = "block";
                    logincontainer.style.visibility = "hidden";
                    logincontainer.style.display = "none";
                    button.style.visibility = "visible";
                    button.style.display = "flex";
                    document.body.style.overflow = "auto";
                    await showStatus(true);
                } else {
                    alert("Admin container not found in the DOM.");
                }
            }
            else{
                if (modcontainer && logincontainer && button) {
                    modcontainer.style.visibility = "visible";
                    modcontainer.style.display = "block";
                    logincontainer.style.visibility = "hidden";
                    logincontainer.style.display = "none";
                    button.style.visibility = "visible";
                    button.style.display = "flex";
                    document.body.style.overflow = "auto";
                    await showStatus(false);
                } else {
                    alert("Mod container not found in the DOM.");
                }
            }
        }
        catch (error) {
                alert("Incorrect username or password");
        }
}


export async function createPlayer(playerName, number, position) {
    try {
        let retval = false;
        const players = await fetchPlayers();
        Object.entries(players).forEach(([playerName, Stats]) => {
            if(parseInt(Stats.info.Number) == parseInt(number)) {
                alert(`Player ${playerName} already has the number ${number}.`);
                retval = true; // Indicate failure
                return false;
            } 
        });
        if(retval) {
            return false;
        }
        const checkPlayerRef = ref(database, `players/${playerName}`); // Reference to the specific player's data
        const playerSnapshot = await get(checkPlayerRef);
        console.log(playerSnapshot.val());
        if(playerSnapshot.exists()) {
            alert(`Player ${playerName} already exists.`);
            
            return false; // Indicate failure
        }
        const playersRef = ref(database, `players/${playerName}`); // Reference to the specific player's data
        const playerData = {
            info: 
            {
                Number: parseInt(number),
                Position: position,
            },
            stats:{}
        };
        await set(playersRef, playerData); // Add the player's data to the database

        alert(`Player ${playerName} created successfully.`);
        await populatePlayerSelect("player-update"); // Update the player select dropdown
        await populatePlayerSelect("player-delete"); // Update the player select dropdown
        await populatePlayerSelect('player-match-update');
        await populatePlayerSelect('player-update-info');
        return true; // Indicate success
    } catch (error) {
        alert("Error creating player:", error.message);
        return false; // Indicate failure
    }
}

export async function updatePlayerStats(playerName, goals, assists,appearances,season) {
    try {
        const playerRef = ref(database, `players/${playerName}`); // Reference to the specific player
        const playerSnapshot = await get(playerRef);

        if (!playerSnapshot.exists()) {
            alert(`Player ${playerName} not found.`);
            return false; // Indicate failure if player does not exist
        }
        // Update the player with the new stats
        await update(ref(database, `players/${playerName}/stats/${season}`), { Goals: goals, Assists: assists, Appearances: appearances });

        alert(`Player ${playerName}'s stats updated to Goals:${goals}, Assists: ${assists}, Appearances: ${appearances} for season ${season}.`);
        return true; // Return the updated value for further use
    } catch (error) {
        alert("Error updating player stats:", error);
        alert(`Error updating player stats: ${error.message}`);
        return false; // Indicate failure
    }
}

export async function populatePlayerSelect(id) {
    try {
        const playersRef = ref(database, 'players');
        const snapshot = await get(playersRef);
        const players = snapshot.val();

        if (players) {
            const playerSelect = document.getElementById(id);
            playerSelect.innerHTML = '<option value="" disabled selected>Select a player</option>'; // Clear the select dropdown
            Object.keys(players).forEach(playerName => {
                const option = document.createElement('option');
                option.value = playerName;
                option.textContent = playerName;
                playerSelect.appendChild(option);
            });
        } else {
            alert("No players data found.");
        }
    } catch (error) {
        alert("Error fetching player data: ", error);
    }
}

export async function populateMatchSelect(id) {
    try {
        const matchesRef = ref(database, 'matches');
        const snapshot = await get(matchesRef);
        const matches = snapshot.val();

        if (matches) {
            const matchesSelect = document.getElementById(id);
            matchesSelect.innerHTML = '<option value="" disabled selected>Select a match</option>'; // Clear the select dropdown
            Object.entries(matches).reverse().forEach(([matchDate, info]) => {
                const option = document.createElement('option');
                option.value = matchDate;
                const splitDate = matchDate.split("-");
                const day = splitDate[2];
                const month = splitDate[1];
                const year = splitDate[0];
                option.textContent = "vs "+ info.Rival + " (" + day + "/" + month + "/" + year + ")";
                matchesSelect.appendChild(option);
            });
        } else {
            alert("No match data found.");
        }
    } catch (error) {
        alert("Error fetching match data: ", error);
    }
}

export async function populateFolderSelect(id) {
    try {
        const foldersRef = ref(database, 'folders');
        const snapshot = await get(foldersRef);
        if(!snapshot.exists()){
            const foldersSelect = document.getElementById(id);
            foldersSelect.innerHTML = '<option value="" selected>Select a folder</option>'; // Clear the select dropdown
            return;
        }
        const folders = snapshot.val();

        if (folders) {
            const foldersSelect = document.getElementById(id);
            foldersSelect.innerHTML = '<option value="" selected>Select a folder</option>'; // Clear the select dropdown
            Object.entries(folders).forEach(([folderName, _]) => {
                const option = document.createElement('option');
                option.value = folderName;
                option.textContent = folderName;
                foldersSelect.appendChild(option);
            });
        } else {
            alert("No folder data found.");
        }
    } catch (error) {
        alert("Error fetching folder data: ", error);
    }
}

export async function populateImagesSelect(foldername, id){
    try {
        const fimagesRef = ref(database, 'folders/' + foldername + '/images');
        const snapshot = await get(fimagesRef);
        if(!snapshot.exists()){
            const foldersSelect = document.getElementById(id);
            foldersSelect.innerHTML = '<option value="" selected>Select an image</option>'; // Clear the select dropdown
            return;
        }
        const images = snapshot.val();

        if (images) {
            const imagesSelect = document.getElementById(id);
            imagesSelect.innerHTML = '<option value="" selected>Select an image</option>'; // Clear the select dropdown
            Object.entries(images).forEach(async ([iid, Vid]) => {
                const option = document.createElement('option');
                option.value = await getDeleteHashById(iid,foldername);
                option.textContent = Vid.Link;
                imagesSelect.appendChild(option);
            });
        } else {
            alert("No image data found.");
        }
    } catch (error) {
        alert("Error fetching image data: ", error);
    }
}

export async function populateVideosSelect(foldername, id){
    try {
        const videosRef = ref(database, 'folders/' + foldername + '/videos');
        const snapshot = await get(videosRef);
        if(!snapshot.exists()){
            const foldersSelect = document.getElementById(id);
            foldersSelect.innerHTML = '<option value="" selected>Select a video</option>'; // Clear the select dropdown
            return;
        }
        const videos = snapshot.val();

        if (videos) {
            const videoSelect = document.getElementById(id);
            videoSelect.innerHTML = '<option value="" selected>Select a video</option>'; // Clear the select dropdown
            Object.entries(videos).forEach(([_, Vid]) => {
                const option = document.createElement('option');
                option.value = Vid.Link;
                option.textContent = Vid.Link;
                videoSelect.appendChild(option);
            });
        } else {
            alert("No video data found.");
        }
    } catch (error) {
        alert("Error fetching video data: ", error);
    }

}

export async function deletePlayer(playerName) {
    try {
        const playerRef = ref(database, `players/${playerName}`);
        const playerSnapshot = await get(playerRef);
        const playerHashesRef = ref(database, `deleteHashes/players/${playerName}`);
        const hashessnapshot = await get(playerHashesRef);

        if (!playerSnapshot.exists()) {
            alert(`Player ${playerName} not found.`);
            return false; // Indicate failure if player does not exist
        }
        if (playerSnapshot.val().info.ImageUrl && hashessnapshot.val().ImageDeleteHash){
            await deleteImageFromImgur(hashessnapshot.val().ImageDeleteHash);
        }
        if (playerSnapshot.val().info.CardUrl && hashessnapshot.val().CardDeleteHash){
            await deleteImageFromImgur(hashessnapshot.val().CardDeleteHash);
        }
        await remove(playerRef); // Remove the player's data from the database
        await remove(playerHashesRef);

        alert(`Player ${playerName} deleted successfully.`);
        await populatePlayerSelect("player-update"); // Update the player select dropdown
        await populatePlayerSelect("player-update-info"); // Update the player info select dropdown
        await populatePlayerSelect("player-delete"); // Update the player select dropdown
        await populatePlayerSelect('player-match-update');
        return true; // Indicate success
    } catch (error) {
        alert("Error deleting player:", error);
        return false; // Indicate failure
    }
}

export async function createMatch(date, time, matchday, stadiuminp, opponent) {
    try {
        const DateRef = ref(database, `matches/${date}`); // Reference to the specific player's data
        const snapshot = await get(DateRef);
        if(snapshot.exists()) {
            alert(`Match on ${date} already exists (vs ${snapshot.val().Rival}) .`);
            return false; // Indicate failure
        }
        const MatchData = {
            Goals: {},
            Matchday: matchday,
            Rival: opponent,
            Time: time,
            Result: "TBD",
            stadium: stadiuminp,
        };
        
        await set(DateRef, MatchData); // Add the match data to the database

        alert(`Match on date ${date} created successfully.`);
        populateMatchSelect("match-update"); // Update the player select dropdown
        populateMatchSelect('match-delete');
        populateMatchSelect("mod-match-update"); // Update the player select dropdown
        populateMatchSelect('mod-match-delete');
        populateMatchSelect('live-match-score');
        populateMatchSelect('mod-live-match-score');
        return true; // Indicate success
    } catch (error) {
        alert("Error creating match:", error);
        return false; // Indicate failure
    }
}

export async function updateMatch(date,time, Goalscorer, Goals, Result, Stadium, Opponent, Matchday) {
    try {
        const DateRef = ref(database, `matches/${date}`); // Reference to the specific player's data
        
        const goalslist = Goals.split(" ");
        if (Goalscorer !== "" && Goals === "") {
            await remove(ref(database, `matches/${date}/Goals/${Goalscorer}`));
        }
        else if(goalslist.length > 0 && Goalscorer !== "") {
            let goalsData = {}; // This will store all goals data

            for (let i = 0; i < goalslist.length; i++) {
                let pos = i + 1;
                const minobj = { [pos]: parseInt(goalslist[i]) };

                // Instead of updating each time, accumulate the data
                goalsData[Goalscorer] = goalsData[Goalscorer] || { Minutes: {} };  // Ensure we have the Minutes object
                goalsData[Goalscorer].Minutes = { ...goalsData[Goalscorer].Minutes, ...minobj };  // Merge new data

            }
            const goalsRef = ref(database, `matches/${date}/Goals`); // Reference to the specific player's data
            await update(goalsRef, goalsData); // Update the goals data in the database
            // await update(DateRef, { Goals: goalsData });
        }

        // After the loop finishes, call update once
        if(Result !== "")
            await update(DateRef, { Result: Result});
        if(time !== "")
            await update(DateRef, { Time: time});
        if(Stadium !== "")
            await update(DateRef, { stadium: Stadium});
        if(Opponent !== "")
            await update(DateRef, { Rival: Opponent});
        if(Matchday !== "")
            await update(DateRef, { Matchday: Matchday});
        alert(`Match on date ${date} updated successfully.`);
        return true; // Indicate success
    } catch (error) {
        alert("Error updating match:", error);
        return false; // Indicate failure
    }
}

export async function getPlayerByName(playerName) {
    try {
        const playerRef = ref(database, `players/${playerName}`);
        const playerSnapshot = await get(playerRef);
        if (playerSnapshot.exists()) {
            return playerSnapshot.val();
        } else {
            alert(`Player ${playerName} not found.`);
            return null;
        }
    }
    catch (error) {
        alert("Error fetching player data: ", error);
        return null;
    }
}getDeleteHashById
export async function getDeleteHashById(id,foldername) {
    try {
        const deletehashesref = ref(database, `deleteHashes/folders/${foldername}/images/${id}`);
        const deletehashessnap = await get(deletehashesref);
        if (deletehashessnap.exists()) {
            return deletehashessnap.val();
        } else {
            alert(`Deletehash not found.`);
            return null;
        }
    }
    catch (error) {
        alert("Error fetching deletehash data: ", error);
        return null;
    }
}
 export async function getImgurApi() {
    try {
        const keyRef = ref(database, `secrets/imgurapi`);
        const keySnapshot = await get(keyRef);
        if (keySnapshot.exists()) {
            return keySnapshot.val();
        } else {
            alert(`Imgur key not found.`);
            return null;
        }
    }
    catch (error) {
        alert("Error fetching imgure key data: ", error);
        return null;
    }
}
export async function getMatchByDate(matchDate) {
    try {
        const matchref = ref(database, `matches/${matchDate}`);
        const matchSnapshot = await get(matchref);
        if (matchSnapshot.exists()) {
            return matchSnapshot.val();
        } else {
            alert(`Match ${matchDate} not found.`);
            return null;
        }
    }
    catch (error) {
        alert("Error fetching match data: ", error);
        return null;
    }
}
export async function getPlayerGoalsMinutes(matchDate, playerName) {
    try {
        const minutesref = ref(database, `matches/${matchDate}/Goals/${playerName}/Minutes`);
        const minutesSnapshot = await get(minutesref);
        if (minutesSnapshot.exists()) {
            const minutesData = minutesSnapshot.val();
            const minutesList = Object.values(minutesData).join(" ");; // Convert object to list
            return minutesList;
        } else {
            return null;
        }
    }
    catch (error) {
        alert("Error fetching match data: ", error);
        return null;
    }
}
export async function getPlayerByNumber(playerNumber) {
    try {
        const players = await fetchPlayers();
        const player = Object.entries(players).find(([name, Stats]) => Stats.info.Number === playerNumber);
        return player ?? undefined;
    }
    catch (error) {
        alert("Error fetching player with number: ", playerNumber);
        return null;
    }
}
export async function updatePlayerInfo(name,birthdate,isRosterVal,description,image,instagramUrl, ethnicity ,cardimg,number,position) {
    try {
        const tplayerRef = ref(database, `players/${name}`);
        const playerRef = ref(database, `players/${name}/info`);
        const snapshot = await get(tplayerRef);
        const playerHashesRef = ref(database, `deleteHashes/players/${name}`);
        const hashessnapshot = await get(playerHashesRef);
        if (!snapshot.exists()) {
            alert(`Player ${name} not found.`);
            return false;
        }
        if (number){
            let retval = false;
            const players = await fetchPlayers();
            Object.entries(players).forEach(([playerName, Stats]) => {
            if(parseInt(Stats.info.Number) == parseInt(number) && playerName != name) {
                alert(`Player ${playerName} already has the number ${number}.`);
                retval = true; // Indicate failure
                return false;
            } 
            });
            if (retval) {
                return false;
            }
            else{
                await update(playerRef, {Number: parseInt(number)});
            }
        }
        if (position){
            await update(playerRef, {Position: position});
        }
        if (!isRosterVal){
            if (hashessnapshot.exists()){
                const hashdata = hashessnapshot.val();
                if(hashdata.ImageDeleteHash){
                    await deleteImageFromImgur(hashdata.ImageDeleteHash);
                    await remove(ref(database, `deleteHashes/players/${name}/ImageDeleteHash`));
                    await remove(ref(database, `players/${name}/info/ImageUrl`));
                }
                if(hashdata.CardDeleteHash){
                    await deleteImageFromImgur(hashdata.CardDeleteHash);
                    await remove(ref(database, `deleteHashes/players/${name}/CardDeleteHash`));
                    await remove(ref(database, `players/${name}/info/CardUrl`));
                }
            }
            await update(playerRef, {isRoster: isRosterVal});
            await remove(ref(database, `players/${name}/info/Description`));
            await remove(ref(database, `players/${name}/info/Birthday`));
            await remove(ref(database, `players/${name}/info/Ethnicity`));
            await remove(ref(database, `players/${name}/info/Instagram`));
        }
        else{

            if (hashessnapshot.exists()){
                const hashdata = hashessnapshot.val();
                if(hashdata.ImageDeleteHash && image){
                    await deleteImageFromImgur(hashdata.ImageDeleteHash);
                }
                if(hashdata.CardDeleteHash && cardimg){
                    await deleteImageFromImgur(hashdata.CardDeleteHash);
                }
            }
            if (image && cardimg){
                const result = await uploadImageToImgur(image);
                const result2 = await uploadImageToImgur(cardimg);
                await update(playerRef, { Description: description, Birthday: birthdate, isRoster: isRosterVal,ImageUrl : result.url, Instagram: instagramUrl, Ethnicity: ethnicity, CardUrl: result2.url });
                await update(playerHashesRef, { ImageDeleteHash : result.deletehash, CardDeleteHash: result2.deletehash });
            }
            else if (image){
                const result = await uploadImageToImgur(image);
                await update(playerRef, { Description: description, Birthday: birthdate, isRoster: isRosterVal,ImageUrl : result.url, Instagram: instagramUrl, Ethnicity: ethnicity });
                await update(playerHashesRef, { ImageDeleteHash : result.deletehash });
            }
            else if (cardimg){
                const result2 = await uploadImageToImgur(cardimg);
                await update(playerRef, { Description: description, Birthday: birthdate, isRoster: isRosterVal, Instagram: instagramUrl, Ethnicity: ethnicity, CardUrl: result2.url });
                await update(playerHashesRef, {CardDeleteHash: result2.deletehash });
            } 
            else{
                await update(playerRef, { Description: description, Birthday: birthdate, isRoster: isRosterVal, Instagram: instagramUrl, Ethnicity: ethnicity });
            }
        }
        alert(`Info for player ${name} updated successfully.`);
        return true;
    } catch (error) {
        alert("Error updating player:", error);
        return false;
    }
}
async function uploadImageToImgur(file) {
    const formData = new FormData();
    formData.append("image", file);
    try {
      const clientid = await getImgurApi();
      const response = await fetch("https://api.imgur.com/3/image", {
        method: "POST",
        headers: {
          Authorization: "Client-ID "+clientid,  // Replace with your Client ID
        },
        body: formData,
      });
  
      const data = await response.json();
  
      if (data.success) {
        const url = data.data.link;
        const deletehash = data.data.deletehash;
        return {url,deletehash}; // The image URL
      } else {
        console.error("Upload failed:", data.data.error);
      }
    } catch (error) {
      console.error("Error uploading image:", error);
    }
  };
  async function deleteImageFromImgur(imageId){
    try {
      const clientid = await getImgurApi();
      const response = await fetch(`https://api.imgur.com/3/image/${imageId}`, {
        method: "DELETE",
        headers: {
          Authorization: "Client-ID "+clientid, // Replace with your Client ID
        },
      });
  
      const data = await response.json();
  
      if (data.success) {
        console.log("Image deleted successfully:", data.data);
      } else {
        console.error("Delete failed:", data.data.error);
      }
    } catch (error) {
      console.error("Error deleting image:", error);
    }
  };
export async function deleteMatch(date) {
    try {
        const matchRef = ref(database, `matches/${date}`);
        const matchSnapshot = await get(matchRef);

        if (!matchSnapshot.exists()) {
            alert(`Match with date ${date} not found.`);
            return false; // Indicate failure if match does not exist
        }

        await remove(matchRef); // Remove the match's data from the database

        alert(`Match with ${date} deleted successfully.`);
        await populateMatchSelect("match-update"); // Update the match select dropdown
        await populateMatchSelect("match-delete"); // Update the match select dropdown
        await populateMatchSelect("mod-match-update"); // Update the match select dropdown
        await populateMatchSelect("mod-match-delete"); // Update the match select dropdown
        await populateMatchSelect('live-match-score');
        await populateMatchSelect('mod-live-match-score');
        return true; // Indicate success
    } catch (error) {
        alert("Error deleting match:", error);
        return false; // Indicate failure
    }
}
export async function googleLogin() {
    try {
        const result = await signInWithPopup(auth, provider);
        const user = result.user;
        // console.log("User Info:", user);
        
    } catch (error) {
        console.error("Error logging in:", error);
    }
}
export async function logout() {
    try {
        await signOut(auth);
        const container = document.getElementById("admin-container"); // Update with your actual container ID
        const modcontainer = document.getElementById("mod-container"); // Update with your actual container ID
        const logincontainer = document.getElementById("login-box"); // Update with your actual container ID
        const button = document.getElementById("logout-button"); // Update with your actual container ID
        let storedHashes = sessionStorage.getItem("deleteHashes");
        if (storedHashes) {
            localStorage.setItem("deleteHashes", storedHashes);
        };
        if (container && logincontainer && modcontainer && button) {
            container.style.visibility = "hidden";
            container.style.display = "none";
            modcontainer.style.visibility = "hidden";
            modcontainer.style.display = "none";
            logincontainer.style.visibility = "visible";
            logincontainer.style.display = "block";
            button.style.visibility = "hidden";
            button.style.display = "none";
            document.body.style.overflow = "hidden";
        } else {
            alert("Admin container not found in the DOM.");
        }
    } catch (error) {
        console.error("Error signing out:", error);
    }
}
onAuthStateChanged(auth, async (user) => {
    if (user) {
        console.log("User logged in");
    } else {
        console.log("User logged out");
    }
});
export function displayGoals(Goals) {
    if (!Goals) {
        return "No goals in this match.";
    }
    let goalsList = "";
    Object.entries(Goals).forEach(([playerName, playerGoals]) => {
        goalsList += `${playerName}: ${Object.values(playerGoals.Minutes).join(" ")}\n`;
    });
    return goalsList;
}

export async function displayRoster() {
    const AllStaff = await getStaff();
    Object.entries(AllStaff).forEach(([name, staff]) => {
        let staffdiv = document.createElement("div");
        staffdiv.classList.add("staff-box");
        staffdiv.addEventListener("click", async function() {
            const iframeContainer = document.getElementById('iframe-container');
            const overlay = document.getElementById('overlay');
            iframeContainer.classList.add('show');
            overlay.classList.add('show');

            const iframe = document.getElementById('iframe');
            const toSend = [name, staff];
            iframe.contentWindow.postMessage({player: toSend}, "*");
            history.pushState({ popupOpen: true }, "", "");
            history.pushState({ popupOpen: true }, "", "");
        });
        const imglink = staff.ImageUrl ?? "default.png";
        staffdiv.innerHTML = `
            <div id="staff-${name}">
                <img src="${imglink}" alt="${name}" />
                <h3 id="staff-${name}-name">${name} </h3>
            </div>
        `;
        document.getElementById("Staff").appendChild(staffdiv);
    });
    const AllPlayers = await fetchPlayers();
    const sortedEntries = Object.entries(AllPlayers).filter(([name, player]) => player.info.isRoster === true).sort((obj1 , obj2) => obj1[1].info.Number - obj2[1].info.Number);
    sortedEntries.forEach(([name, Stats]) => {
        let playerdiv = document.createElement("div");
        playerdiv.classList.add("players-box");
        playerdiv.addEventListener("click", async function() {
            const player = await getPlayerByNumber(Stats.info.Number);
            const iframeContainer = document.getElementById('iframe-container');
            const overlay = document.getElementById('overlay');
            iframeContainer.classList.add('show');
            overlay.classList.add('show');

            const iframe = document.getElementById('iframe');
            iframe.contentWindow.postMessage({player: player}, "*");
            history.pushState({ popupOpen: true }, "", "");
            history.pushState({ popupOpen: true }, "", "");

        });
        const imglink = Stats.info.ImageUrl ?? "default.png";
        playerdiv.innerHTML = `
            <div id="player-${Stats.info.Number}">
                <img src="${imglink}" alt="${name}" />
                <h3 id="player-${Stats.info.Number}-name">${Stats.info.Number}. ${name} </h3>
            </div>
        `;

        switch(Stats.info.Position) {
            case "Goalkeeper":
                document.getElementById("Goalkeepers").appendChild(playerdiv);
                break;
            case "Defender":
                document.getElementById("Defenders").appendChild(playerdiv);
                break;
            case "Midfielder":
                document.getElementById("Midfielders").appendChild(playerdiv);
                break;
            case "Attacker":
                document.getElementById("Attackers").appendChild(playerdiv);
                break;

        }
    });
}

export async function deleteImage(playerName) {
    try {
        const playerRef = ref(database, `players/${playerName}`);
        const snapshot = await get(playerRef);
        const playerHashesRef = ref(database, `deleteHashes/players/${playerName}`);
        const hashessnapshot = await get(playerHashesRef);
        if (!snapshot.exists()){
            alert(`Player ${playerName} not found.`);
            return false;

        }
            const playerData = snapshot.val();
            const hashdata = hashessnapshot.val();
            if(hashdata.ImageDeleteHash){
                await deleteImageFromImgur(hashdata.ImageDeleteHash);
                const ImageDeleteHashRef = ref(database, `deleteHashes/players/${playerName}/ImageDeleteHash`);
                await remove(ImageDeleteHashRef);
            }
            if(playerData.info.ImageUrl){
                const ImageUrlRef = ref(database, `players/${playerName}/info/ImageUrl`);
                await remove(ImageUrlRef);
            }
            alert(`Image for player ${playerName} deleted successfully.`);
            return true;
        }
    catch (error) {
        alert("Error deleting image:", error);
        return false;
    }
}

export async function deleteCardImage(playerName) {
    try {
        const playerRef = ref(database, `players/${playerName}`);
        const snapshot = await get(playerRef);
        const playerHashesRef = ref(database, `deleteHashes/players/${playerName}`);
        const hashessnapshot = await get(playerHashesRef);
        if (!snapshot.exists()){
            alert(`Player ${playerName} not found.`);
            return false;
        }
            const playerData = snapshot.val();
            const hashdata = hashessnapshot.val();
            if(hashdata.CardDeleteHash){
                await deleteImageFromImgur(hashdata.CardDeleteHash);
                const CardDeleteHashRef = ref(database, `deleteHashes/players/${playerName}/CardDeleteHash`);
                await remove(CardDeleteHashRef);
            }
            if(playerData.info.CardUrl){
                const CardUrlRef = ref(database, `players/${playerName}/info/CardUrl`);
                await remove(CardUrlRef);
            }
            alert(`Card image for player ${playerName} deleted successfully.`);
            return true;
        }
    catch (error) {
        alert("Error deleting image:", error);
        return false;
    }
}
export function getGreekOffset() {
    const now = new Date();
    const formatter = new Intl.DateTimeFormat("en-US", { 
        timeZone: "Europe/Athens", 
        timeZoneName: "longOffset" 
    });

    const parts = formatter.formatToParts(now);
    const offset = parts.find(part => part.type === "timeZoneName").value;

    return offset.split("+")[1].split(":")[0] * -60; // Example: "GMT+2" or "GMT+3"
}

function convertToLocalTime(dateString , timeString) {
    let matchDate = new Date(dateString + "T" + timeString);
    let timezoneOffset = new Date().getTimezoneOffset();
    let greekoffset = getGreekOffset();
    let adjustedTime = new Date(matchDate.getTime() + (greekoffset - timezoneOffset) * 60 * 1000);

    // display the date and time in PST timezone
    return adjustedTime;
}

export async function getNextFutureMatch(){
const matches = await fetchMatches();
const today = new Date();
let matchToReturn = undefined;
const updatedMatches = Object.entries(matches).map(([date, match]) => ({
    date,
    localTime: convertToLocalTime(date, match.Time),
    ...match,
}));
  const now = Date.now();
  const pastMatches = updatedMatches.filter(m => m.localTime < now);
  const futureMatches = updatedMatches.filter(m => m.localTime > now);

  // Sort to get nearest ones
  pastMatches.sort((a, b) => b.localTime - a.localTime);   // newest past first
  futureMatches.sort((a, b) => a.localTime - b.localTime); // earliest upcoming first

  const previousMatch = pastMatches[0] || null;
  const nextMatch = futureMatches[0] || null;
    // Object.entries(matches).reverse().forEach(([date, match]) => {
    //     let matchDate = new Date(date + "T" + match.Time);
    //     let timezoneOffset = new Date().getTimezoneOffset();
    //     let greekoffset = getGreekOffset();
    //     let adjustedTime = new Date(matchDate.getTime() + (greekoffset - timezoneOffset) * 60 * 1000);

    //     // display the date and time in PST timezone
    //     matchDate = adjustedTime;
    //     if(matchDate < today){
    //         if(matchToReturn == undefined){
    //             matchToReturn = [undefined, undefined, undefined,undefined, date, match.Time, match.Rival,match.Result];
    //             return;
    //         }
    //         matchToReturn.push(date, match.Time, match.Rival,match.Result);
    //         return;
    //     }
    //     matchToReturn = [date, match.Time, match.Rival,match.Result];
    // });
    matchToReturn = [nextMatch ? nextMatch.localTime : undefined, nextMatch ? nextMatch.Rival : undefined, nextMatch ? nextMatch.Result : undefined, previousMatch ? previousMatch.localTime : undefined, previousMatch ? previousMatch.Rival : undefined, previousMatch ? previousMatch.Result : undefined];
    //console.log(matchToReturn);
    return matchToReturn;
}

export async function addImageOrVideo(images, video,videoCaption, foldername){
    try{ 
        // const foldersRef = ref(database, "folders");
        // const snapshot = await get(foldersRef);
        // console.log(images);
        // if(!snapshot.exists()){
        //     console.log("Snapshot exists.")
        //     if(images){
        //         for (const image of images) {
        //             if (!image.type.startsWith("image/")) continue; // Skip non-image files
        //             const result = await uploadImageToImgur(image);
        //             console.log(result);
        //             await set(foldersRef, {[foldername]: {images: [result.url]}});
        //             const imagesRef = ref(database, `folders/${foldername}/images`);
        //             const snapshot2 = await get(imagesRef);
        //             snapshot2.forEach(async childSnapshot => {
        //                 if (childSnapshot.val() === result.url) {
        //                 const foundKey = childSnapshot.key;  // Get the matching key
        //                 await set(ref(database, `deleteHashes/folders/${foldername}/images/${foundKey}`), result.deletehash);
        //                 return;
        //                 }
        //             });
        //         }
        //     }
        //     if(video){
        //         await set(foldersRef, {[foldername]: {videos: [video]}});
        //     }
        //     populateFolderSelect('gallery-folder');
        //     populateFolderSelect('delete-folder');
        //     populateFolderSelect('delete-from-folder');
        //     alert("Image or video added successfully");
        //     return;
        // }
        // const folderRef = ref(database, `folders/${foldername}`);
        // const folderSnapshot = (await get(folderRef));
        // if(!folderSnapshot.exists()){
        //     if(images){
        //         for (const image of images) {
        //             const result = await uploadImageToImgur(image);
        //             await set(folderRef, {images: [result.url]});
        //             const imagesRef = ref(database, `folders/${foldername}/images`);
        //             const snapshot2 = await get(imagesRef);
        //             snapshot2.forEach(async childSnapshot => {
        //                 if (childSnapshot.val() === result.url) {
        //                 const foundKey = childSnapshot.key;  // Get the matching key
        //                 await set(ref(database, `deleteHashes/folders/${foldername}/images/${foundKey}`), result.deletehash);
        //                 //console.log(foundKey);
        //                 return;
        //                 }
        //             });
        //         }
        //     }
        //     if(video){
        //         await set(folderRef, {videos: [video]});
        //     }
        //     populateFolderSelect('gallery-folder');
        //     populateFolderSelect('delete-folder');
        //     populateFolderSelect('delete-from-folder');
        //     alert("Image or video added successfully");
        //     return;
        // }

        if(images){
            for (const image of images) {
                if (!image.type.startsWith("image/")) continue; // Skip non-image files
                const result = await uploadImageToImgur(image);
                // console.log(result);
                const imagesRef = ref(database, `folders/${foldername}/images`);
                const imagesSnapshot = (await get(imagesRef));
                if(imagesSnapshot.exists()){
                    const images2 = imagesSnapshot.val(); // Retrieve current images
                    const updatedImages = [...(Array.isArray(images2) ? images2 : []), {Link: result.url,Caption: ""}]; // Ensure it's an array and append the new image
                    await set(imagesRef, updatedImages); // Save updated array to Firebase
                    // let max = -1;
                    // images2.forEach((img, i) => {
                    //     if(i > max){
                    //         max = i;
                    //     }
                    // });
                    // if (max != -1){
                    //     const imagesRef2 = ref(database, `folders/${foldername}/images/${max+1}`);  
                    //     await set(imagesRef2, result.url);
                    // }
                    // else{
                    //     const imagesRef2 = ref(database, `folders/${foldername}/images/${0}`);  
                    //     await set(imagesRef2, result.url);
                    // }
                    const newImagesSnapshot = (await get(imagesRef));
                    //console.log(newImagesSnapshot.val());
                    let foundKey = -1;
                    newImagesSnapshot.forEach(childSnapshot2 => {
                        if (childSnapshot2.val().Link === result.url) {
                        foundKey = childSnapshot2.key;  // Get the matching key
                        //console.log(foundKey);
                        return;
                        }
                    });
                    if (foundKey != -1){

                        await set(ref(database, `deleteHashes/folders/${foldername}/images/${foundKey}`), result.deletehash);
                    }
                    else{
                        alert("Error adding image to deleteHashes");
                    }
                }
                else{
                    await set(imagesRef, {Link: result.url,Caption: ""});
                    const newImagesSnapshot = (await get(imagesRef));
                    newImagesSnapshot.forEach(async childSnapshot => {
                        if (childSnapshot.val().Link === result.url) {
                        const foundKey = childSnapshot.key;  // Get the matching key
                        await set(ref(database, `deleteHashes/folders/${foldername}/images/${foundKey}`), result.deletehash);
                        //console.log(foundKey);
                        return;
                        }
                    });
                }
            }
        }
        if(video){
            const videosRef = ref(database, `folders/${foldername}/videos`);
            const videosSnapshot = (await get(videosRef));
            if (videosSnapshot.exists()) {
                const videos = videosSnapshot.val(); // Retrieve current videos
                const updatedVideos = [...(Array.isArray(videos) ? videos : []), {Link: video,Caption: videoCaption}]; // Ensure it's an array and append the new video
                await set(videosRef, updatedVideos); // Save updated array to Firebase
            } 
            else{
                await set(videosRef, [{Link: video,Caption: videoCaption}]);
            }
        }
        populateFolderSelect('gallery-folder');
        populateFolderSelect('delete-folder');
        populateFolderSelect('delete-from-folder');
        populateFolderSelect('edit-from-folder');
        alert("Images or video added successfully");
    }catch(error){
        alert("Error adding image or video:", error);
    }
    
}

export async function getImages(foldername){
    try{
        const imagesRef = ref(database, `folders/${foldername}/images`);
        const snapshot = await get(imagesRef);
        if(snapshot.exists()){
            return snapshot.val();
        }
        return null;
    }catch(error){
        alert("Error fetching images:", error);
        return null;
    }
}

export async function getVideos(foldername){
    try{
        const videosRef = ref(database, `folders/${foldername}/videos`);
        const snapshot = await get(videosRef);
        if(snapshot.exists()){
            return snapshot.val();
        }
        return null;
    }catch(error){
        alert("Error fetching videos:", error);
        return null;
    }
}

export async function getFolders(){
    const foldersRef = ref(database, "folders"); 
    const snapshot = await get(foldersRef);
    if(snapshot.exists()){
        let index = 0;
        const folderdiv = document.getElementById("folders");
        Object.entries(snapshot.val()).forEach(([foldername, files]) => {
            let folder = document.createElement("div");
            folder.classList.add("folder");
            let idstring = "folder" + index;
            folder.id = idstring;
            folder.innerHTML = `<p class="foldertext">${foldername}</p>`;
            folder.addEventListener("click", async function(){
                let media = [undefined, undefined];
                const images = await getImages(foldername);
                const videos = await getVideos(foldername);
                
                if(images){
                    media[0] = images;
                }
                if(videos){
                    media[1] = videos;
                }

                const iframeContainer = document.getElementById('iframe-container');
                const overlay = document.getElementById('overlay');
                iframeContainer.classList.add('show');
                overlay.classList.add('show');

                const iframe = document.getElementById('iframe');
                iframe.contentWindow.postMessage({media: media}, "*");
                history.pushState({ popupOpen: true }, "","");
                history.pushState({ popupOpen: true }, "", "");
            });
            folderdiv.appendChild(folder);
            index++;
        });

    }
    else{
        document.getElementById("folders").innerHTML = '<h2 class="folderdivtext"> Δεν υπάρχει υλικό ανεβασμένο ακόμα</h2>';
    }
}

export async function deleteImageOrVideo(foldername, deletehash, video){
    try{
        const folderRef = ref(database, `folders/${foldername}`);
        const folderSnapshot = (await get(folderRef));
        if(!folderSnapshot.exists()){
            alert("Folder not found");
            return;
        }
        if(video){
            const videosRef = ref(database, `folders/${foldername}/videos`);
            const videosSnapshot = (await get(videosRef));
            if (videosSnapshot.exists()) {
                const videos = videosSnapshot.val();
                const updatedVideos = videos.filter((vid) => vid.Link !== video);
                await set(videosRef, updatedVideos);
            }
            alert("Video deleted successfully");
        }
        if(deletehash){
            const imagesRef = ref(database, `folders/${foldername}/images`);
            const imagesSnapshot = (await get(imagesRef));
            if(imagesSnapshot.exists()){
                const imagesDeleteHashesRef = ref(database, `deleteHashes/folders/${foldername}/images`);
                const imagesDeleteHashesSnapshot = (await get(imagesDeleteHashesRef));
                let foundKey = -1;
                imagesDeleteHashesSnapshot.forEach(childSnapshot => {
                    if (childSnapshot.val() === deletehash) {
                    foundKey = childSnapshot.key;  // Get the matching key
                    return;
                }
            });
            if (foundKey != -1){
                const images = imagesSnapshot.val();
                const hashes = imagesDeleteHashesSnapshot.val();
                const toDelete = ref(database, `folders/${foldername}/images/${foundKey}`);
                const image = await get(toDelete);
                const updatedImages = images.filter((img) => img.Link !== image.val().Link);
                const updatedHashes = hashes.filter((hsh) => hsh !== deletehash);
                await deleteImageFromImgur(deletehash);
                await set(imagesRef, updatedImages);
                await set(imagesDeleteHashesRef, updatedHashes);
                // await remove(toDelete);
                // await remove(ref(database, `deleteHashes/folders/${foldername}/images/${foundKey}`));
                }
            }
            alert ("Image deleted successfully");
        }
    }catch(error){
        alert("Error deleting image or video:", error);
    }
}

export async function deleteFolder(foldername){
    try{
        const folderRef = ref(database, `folders/${foldername}`);
        const foderhashesRef = ref(database, `deleteHashes/folders/${foldername}`);
        const hashessnapshot = await get(foderhashesRef);
        if(hashessnapshot.exists()){
            const hashdata = hashessnapshot.val();
            if(hashdata.images){
                for (const [key, value] of Object.entries(hashdata.images)){
                    await deleteImageFromImgur(value);
                }
            }
        }
        await remove(folderRef);
        await remove(foderhashesRef);
        populateFolderSelect('gallery-folder');
        populateFolderSelect('delete-folder');
        populateFolderSelect('delete-from-folder');
        populateFolderSelect('edit-from-folder');
        alert("Folder deleted successfully");
    }catch(error){
        alert("Error deleting folder:", error);
    }
}

export async function createArticle(title, content, author, type,Hashes){
    const articlesRef = ref(database, "articles");
    const snapshot = await get(articlesRef);
    let fdate = new Date();
    let timezoneOffset = new Date().getTimezoneOffset();
    let greekoffset = getGreekOffset();
    let adjustedTime = new Date(fdate.getTime() - (greekoffset - timezoneOffset) * 60 * 1000);
    const date = adjustedTime.toLocaleString('sv-SE', {
        year: 'numeric',
        month: '2-digit',
        day: '2-digit',
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit',
        hour12: false,
    }).replace(' ', 'T');
    
    const articleHashesRef = ref(database, `deleteHashes/articles/${date}`);
    if(!snapshot.exists){
        await set(articlesRef, {[date]: {title: title, content: content, author: author, type: type}});
        if(Hashes && Hashes.length > 0){
            await set(articleHashesRef, Hashes);
        }
        alert("Article created successfully");
        return;
    }

    const articleRef = ref(database, `articles/${date}`);
    const articleSnapshot = await get(articleRef);
    if(articleSnapshot.exists()){
        alert("Article already exists");
        return;
    }

    await set(articleRef, {title: title, content: content, author: author, type: type});
    if(Hashes && Hashes.length > 0){
        await set(articleHashesRef, Hashes);
    }
    alert("Article created successfully");
}

export async function populateArticleSelect(id){
    const articlesRef = ref(database, "articles");
    const snapshot = await get(articlesRef);

    const articleSelect = document.getElementById(id);
    articleSelect.innerHTML = '<option value="" disabled selected>Select an article</option>'; // Clear the select dropdown
    if(snapshot.exists()){
        const articles = snapshot.val();
        
        Object.entries(articles).forEach(([date, info]) => {
            const option = document.createElement('option');
            option.value = date;
            option.textContent = info.title;
            articleSelect.appendChild(option);
        });
    }
}

export async function deleteArticle(date){
    const articleRef = ref(database, `articles/${date}`);
    const articleSnapshot = await get(articleRef);
    if(!articleSnapshot.exists()){
        alert("Article not found");
        return; 
    }
    const articleHashesRef = ref(database, `deleteHashes/articles/${date}`);
    const hashessnapshot = await get(articleHashesRef);
    if(hashessnapshot.exists()){
        const hashdata = hashessnapshot.val();
        for (const [key, value] of Object.entries(hashdata)){
            await deleteImageFromImgur(value);
        }
    }
    await remove(articleRef);
    await remove(articleHashesRef);
    alert("Article deleted successfully");
}

export async function getArticles(){
    const articlesRef = ref(database, "articles");
    const snapshot = await get(articlesRef);
    if(!snapshot.exists){
        return undefined;
    }
    else{
        return snapshot.val();
    }
}

export async function createStaff(name, role){
    const staffRef = ref(database, "staff");
    const snapshot = await get(staffRef);

    if(!snapshot.exists){
        await set(staffRef, {[name]: {role: role}});
        alert("Staff member created successfully");
        return;
    }

    const staffMemberRef = ref(database, `staff/${name}`);
    const staffMemberSnapshot = await get(staffMemberRef);
    if(staffMemberSnapshot.exists()){
        alert("Staff member already exists");
        return;
    }

    await set(staffMemberRef, {role: role});
    alert("Staff member created successfully");
}

export async function populateStaffSelect(id){
    const staffRef = ref(database, "staff");
    const snapshot = await get(staffRef);

    const staffSelect = document.getElementById(id);
    staffSelect.innerHTML = '<option value="" disabled selected>Select a staff member</option>'; // Clear the select dropdown
    if(snapshot.exists()){
        const staff = snapshot.val();
        
        Object.keys(staff).forEach(name => {
            const option = document.createElement('option');
            option.value = name;
            option.textContent = name;
            staffSelect.appendChild(option);
        });
    }
}

export async function updateStaff(name, image, cardimg, birthday, description, instagramUrl, ethnicity){
    const staffRef = ref(database, `staff/${name}`);
    const snapshot = await get(staffRef);
    const staffHashesRef = ref(database, `deleteHashes/staff/${name}`);
    const hashessnapshot = await get(staffHashesRef);
    if(!snapshot.exists()){
        alert("Staff member not found");
        return;
    }
    if (hashessnapshot.exists()){
        const hashdata = hashessnapshot.val();
        if(hashdata.ImageDeleteHash && image){
            await deleteImageFromImgur(hashdata.ImageDeleteHash);
        }
        if(hashdata.CardDeleteHash && cardimg){
            await deleteImageFromImgur(hashdata.CardDeleteHash);
        }
    }
    if(image && cardimg){
        const result = await uploadImageToImgur(image);
        const result2 = await uploadImageToImgur(cardimg);
        await update(staffRef, {Birthday: birthday, Description: description, ImageUrl: result.url, CardUrl: result2.url, Instagram: instagramUrl, Ethnicity:  ethnicity});
        await update(staffHashesRef, { ImageDeleteHash : result.deletehash, CardDeleteHash: result2.deletehash });
    }
    else if(image){
        const result = await uploadImageToImgur(image);
        await update(staffRef, {Birthday: birthday, Description: description, ImageUrl: result.url, Instagram: instagramUrl, Ethnicity: ethnicity});
        await update(staffHashesRef, { ImageDeleteHash : result.deletehash});
    }
    else if(cardimg){
        const result2 = await uploadImageToImgur(cardimg);
        await update(staffRef, {Birthday: birthday, Description: description, CardUrl: result2.url, Instagram: instagramUrl, Ethnicity: ethnicity});
        await update(staffHashesRef, { CardDeleteHash: result2.deletehash });
    }
    else{
        await update(staffRef, {Birthday: birthday, Description: description, Instagram: instagramUrl, Ethnicity: ethnicity});
    }
    alert("Staff member updated successfully");

}

export async function getStaffByName(name){
    const staffRef = ref(database, `staff/${name}`);
    const snapshot = await get(staffRef);
    if(snapshot.exists()){
        return snapshot.val();
    }
    return null;
}

export async function deleteStaff(name){
    const staffRef = ref(database, `staff/${name}`);
    const staffSnapshot = await get(staffRef);
    const staffHashesRef = ref(database, `deleteHashes/staff/${name}`);
    const hashessnapshot = await get(staffHashesRef);

        if (!staffSnapshot.exists()) {
            alert(`Staff ${playerName} not found.`);
            return false; // Indicate failure if player does not exist
        }
        if (staffSnapshot.val().ImageUrl && hashessnapshot.val().ImageDeleteHash){
            await deleteImageFromImgur(hashessnapshot.val().ImageDeleteHash);
        }
        if (staffSnapshot.val().CardUrl && hashessnapshot.val().CardDeleteHash){
            await deleteImageFromImgur(hashessnapshot.val().CardDeleteHash);
        }
    await remove(staffRef);
    await remove(staffHashesRef);
    alert("Staff member deleted successfully");
}

export async function deleteStaffImage(name) {
    try {
        const staffRef = ref(database, `staff/${name}`);
        const snapshot = await get(staffRef);
        const staffHashesRef = ref(database, `deleteHashes/staff/${name}`);
        const hashessnapshot = await get(staffHashesRef);
        if (!snapshot.exists()){
            alert(`Staff member ${name} not found.`);
            return false;

        }
            const staffData = snapshot.val();
            const hashdata = hashessnapshot.val();
            if(hashdata.ImageDeleteHash){
                await deleteImageFromImgur(hashdata.ImageDeleteHash);
                const ImageDeleteHashRef = ref(database, `deleteHashes/staff/${name}/ImageDeleteHash`);
                await remove(ImageDeleteHashRef);
            }
            if(staffData.ImageUrl){
                const ImageUrlRef = ref(database, `staff/${name}/ImageUrl`);
                await remove(ImageUrlRef);
            }
            alert(`Image for staff member ${name} deleted successfully.`);
            return true;
    }
     catch (error) {
        alert("Error deleting image:", error);
        return false;
    }
}

export async function deleteStaffCardImage(name) {
    try {
        const staffRef = ref(database, `staff/${name}`);
        const snapshot = await get(staffRef);
        const staffHashesRef = ref(database, `deleteHashes/staff/${name}`);
        const hashessnapshot = await get(staffHashesRef);
        if (!snapshot.exists()){
            alert(`Staff member ${name} not found.`);
            return false;
        }
            const staffData = snapshot.val();
            const hashdata = hashessnapshot.val();
            if(hashdata.CardDeleteHash){
                await deleteImageFromImgur(hashdata.CardDeleteHash);
                const CardDeleteHashRef = ref(database, `deleteHashes/staff/${name}/CardDeleteHash`);
                await remove(CardDeleteHashRef);
            }
            if(staffData.CardUrl){
                const CardUrlRef = ref(database, `staff/${name}/CardUrl`);
                await remove(CardUrlRef);
            }
            alert(`Card image for staff member ${name} deleted successfully.`);
            return true;
        }
    catch (error) {
        alert("Error deleting image:", error);
        return false;
    }
}

export async function getStaff(){
    const staffRef = ref(database, "staff");
    const snapshot = await get(staffRef);
    if(!snapshot.exists){
        return undefined;
    }
    else{
        return snapshot.val();
    }
}
export async function isXIPresent(){
    const XIref = ref(database, "XI");
    const snapshot = await get(XIref);
    if(snapshot.exists()){
        return true;
    }
    return false;
}
export async function deleteXIImage(){
    const XIref = ref(database, "XI");
    const XIHashesRef = ref(database, `deleteHashes/XI`);
    const hashessnapshot = await get(XIHashesRef);
    if(hashessnapshot.exists()){
        const hashdata = hashessnapshot.val();
        if(hashdata.ImageDeleteHash){
            await deleteImageFromImgur(hashdata.ImageDeleteHash);
        }
    }
    await remove(XIref);
    await remove(XIHashesRef);
    alert("XI image deleted successfully");

}
async function deleteXIImageWithoutAlert(){
    const XIref = ref(database, "XI");
    const XIHashesRef = ref(database, `deleteHashes/XI`);
    const hashessnapshot = await get(XIHashesRef);
    if(hashessnapshot.exists()){
        const hashdata = hashessnapshot.val();
        if(hashdata.ImageDeleteHash){
            await deleteImageFromImgur(hashdata.ImageDeleteHash);
        }
    }
    await remove(XIref);
    await remove(XIHashesRef);

}
export async function uploadXIImage(image){
    try{
        await deleteXIImageWithoutAlert()
        const result = await uploadImageToImgur(image);
        const XIref = ref(database, "XI");
        await set(XIref, {ImageUrl: result.url});
        const XIHashesRef = ref(database, `deleteHashes/XI`);
        await set(XIHashesRef, {ImageDeleteHash: result.deletehash});
        alert("Image uploaded successfully");
    }catch(error){
        alert("Error uploading image:", error);
    }
    
}
export async function getXIImage(){
    try{
        const XIref = ref(database, "XI");
        const snapshot = await get(XIref);
        if(snapshot.exists()){
            return snapshot.val().ImageUrl;
        }
        return null;
    }catch(error){
        alert("Error fetching XI image:", error);
        return null;
    }
}
export async function deleteHashes(hashes){
    try{
        for (const value of hashes){
            await deleteImageFromImgur(value);
        }
    }
    catch(error){
        alert("Error deleting image:", error);
    }
}
export async function getImageCaption(folder,img){
    try{
        const imagesref = ref(database, `folders/${folder}/images`);
        const snapshot = await get(imagesref);
        if(snapshot.exists()){
            const images = snapshot.val();
            for (const image of images){
                if(image.Link === img){
                    return image.Caption;
                }
            }
        }
        alert("Image not found");
        return null;
    }
    catch(error){
        alert("Error getting image caption:", error);
        return null;
    }
}
export async function getVideoCaption(folder,vid){
    try{
        const videosref = ref(database, `folders/${folder}/videos`);
        const snapshot = await get(videosref);
        if(snapshot.exists()){
            const videos = snapshot.val();
            for (const video of videos){
                if(video.Link === vid){
                    return video.Caption;
                }
            }
        }
        alert("Video not found");
        return null;
    }
    catch(error){
        alert("Error getting video caption:", error);
        return null;
    }
}
export async function editImageOrVideoCaption(folder,img,imgcaption,vid,vidcaption){
    try{
        if (img){
            const imagesref = ref(database, `folders/${folder}/images`);
            const imagesnapshot = await get(imagesref);
            if(imagesnapshot.exists()){
                const images = imagesnapshot.val();
                for (const image of images){
                    if(image.Link === img){
                        image.Caption = imgcaption;
                        await set(imagesref, images);
                        break;
                    }
                }
            }
            else{
                alert("Image not found");
                return;
            }
        }
        if(vid){
            const videosref = ref(database, `folders/${folder}/videos`);
            const videosnapshot = await get(videosref);
            if(videosnapshot.exists()){
                const videos = videosnapshot.val();
                    for (const video of videos){
                        if(video.Link === vid){
                            video.Caption = vidcaption;
                            await set(videosref, videos);
                            break;
                        }
                    }
            }
            else{
                alert("Video not found");
                return ;
            }
        }
        alert("Caption edited successfully");
        return;
    }
    catch(error){
        alert("Error editing caption:", error);
    }

}
export async function getStadiums(){
    try{
        const stadiumsRef = ref(database, "stadiums");
        const snapshot = await get(stadiumsRef);
        if(!snapshot.exists){
            return undefined;
        }
        else{
            return snapshot.val();
        }
    }
    catch(error){
        alert("Error fetching stadiums:", error);
        return null;
    }
}
export async function getRegisteredStadiums(){
    try{
        const stadiumsRef = ref(database, "stadiums");
        const snapshot = await get(stadiumsRef);
        if(!snapshot.exists){
            return undefined;
        }
        else{
            let stadiums = snapshot.val();
            let stadiumsWithCoords = [];
            for (const [name, stadium] of Object.entries(stadiums)){
                if(stadium.isRegistered){
                    stadiumsWithCoords.push({name,stadium});  
                }
            }
            return stadiumsWithCoords;
        }
    }
    catch(error){
        alert("Error fetching stadiums:", error);
        return null;
    }
}
export async function getStadiumByName(name){
    try{
        const stadiumRef = ref(database, `stadiums/${name}`);
        const snapshot = await get(stadiumRef);
        if(snapshot.exists()){
            return snapshot.val();
        }
        alert("Stadium not found");
        return;
    }
    catch(error){
        alert("Error fetching stadium:", error);
        return null;
    }
}
export async function deleteStadium(name){
    try{
        const stadiumRef = ref(database, `stadiums/${name}`);
        const stadiumSnapshot = await get(stadiumRef);
        if(!stadiumSnapshot.exists()){
            alert("Stadium not found");
            return;
        }
        await remove(stadiumRef);
        
        alert(`Stadium ${name} deleted successfully`);
    }
    catch(error){
        alert("Error deleting stadium:", error);
    }
}
export async function updateStadium(name, lat, lon, link, isRegistered){
    try{
        const stadiumRef = ref(database, `stadiums/${name}`);
        const snapshot = await get(stadiumRef);
        if(!snapshot.exists()){
            alert("Stadium not found");
            return;
        }
        if(isRegistered){
            await set(stadiumRef, {Latitude: +lat, Longitude: +lon, MapLink: link, isRegistered: isRegistered});
        }
        else{
            if(link){
                await set(stadiumRef, {MapLink: link, isRegistered: false});
            }
            else{
                await set(stadiumRef, {isRegistered: false});
            }
        }
        
        alert(`Stadium ${name} updated successfully`);
    }
    catch(error){
        alert("Error updating stadium:", error);
    }
}
export async function createStadium(name, lat, lon, link, isRegistered){
    try{
        const stadiumRef = ref(database, `stadiums/${name}`);
        const snapshot = await get(stadiumRef);

        if(snapshot.exists()){
            alert("Stadium already exists");
            return;
        }
        if(isRegistered){
            await set(stadiumRef, {Latitude: +lat, Longitude: +lon, MapLink: link, isRegistered: isRegistered});
        }
        else{
            if(link){
                await set(stadiumRef, {MapLink: link, isRegistered: false});
            }
            else{
                await set(stadiumRef, {isRegistered: false});
            }
        }
        alert(`Stadium ${name} created successfully`);
    }
    catch (error){
        alert("Error creating stadium:", error);
    }
}
export async function populateStadiumSelect(id){
    try{
        const stadiumsref = ref(database, "stadiums");
        const snapshot = await get(stadiumsref);

        const stadiumSelect = document.getElementById(id);
        stadiumSelect.innerHTML = '<option value="" disabled selected>Select a stadium</option>'; // Clear the select dropdown
        if(snapshot.exists()){
            const stadiums = snapshot.val();
            
            Object.entries(stadiums).forEach(([name,stadium]) => {
                const option = document.createElement('option');
                option.value = name;
                option.textContent = name;
                stadiumSelect.appendChild(option);
            });
        }
    }
    catch(error){
        alert("Error populating stadium select:", error);
    }
}
export async function isAdmin(id){
    try{
        const adminRef = ref(database, `admins/${id}`);
        const snapshot = await get(adminRef);
        if(snapshot.exists()){
            return snapshot.val();
        }
        return false;
    }
    catch(error){
        alert("Error checking if you are admin:", error);
        return false;
    }
}
export async function getInfo(){
    try{
        const infoRef = ref(database, "info");
        const snapshot = await get(infoRef);
        if(snapshot.exists()){
            return snapshot.val();
        }
        return null;
    }
    catch(error){
        alert("Error fetching info:", error);
        return null;
    }
}
export async function startMatch(minutes) {
    try {
        const infoRef = ref(database, "info");
        const snapshot = await get(infoRef);
        if (!snapshot.exists()) {
            alert("Info doesn't exist!");
            return;
        }
        let fdate = new Date();
        fdate.setMinutes(fdate.getMinutes() - minutes);
        let timezoneOffset = new Date().getTimezoneOffset();
        let greekoffset = getGreekOffset();
        let adjustedTime = new Date(fdate.getTime() - (greekoffset - timezoneOffset) * 60 * 1000);
        const date = adjustedTime.toLocaleString('sv-SE', {
            year: 'numeric',
            month: '2-digit',
            day: '2-digit',
            hour: '2-digit',
            minute: '2-digit',
            second: '2-digit',
            hour12: false,
        }).replace(' ', 'T');
        await update(infoRef, {state: "started",startedTime: date});
        alert("Match started successfully");
    } catch (error) {
        alert("Error starting match:", error);
    }
    
}
export async function finishMatch() {
    try {
        const infoRef = ref(database, "info");
        const snapshot = await get(infoRef);
        if (!snapshot.exists()) {
            alert("Info doesn't exist!");
            return;
        }
        let fdate = new Date();
        let timezoneOffset = new Date().getTimezoneOffset();
        let greekoffset = getGreekOffset();
        let adjustedTime = new Date(fdate.getTime() - (greekoffset - timezoneOffset) * 60 * 1000);
        const date = adjustedTime.toLocaleString('sv-SE', {
            year: 'numeric',
            month: '2-digit',
            day: '2-digit',
            hour: '2-digit',
            minute: '2-digit',
            second: '2-digit',
            hour12: false,
        }).replace(' ', 'T');
        await update(infoRef, {state: "finished",finishedTime: date});
        alert("Match finished successfully");
    } catch (error) {
        alert("Error finishing match:", error);
    }
    
}
export async function matchHalf() {
    try {
        const infoRef = ref(database, "info");
        const snapshot = await get(infoRef);
        if (!snapshot.exists()) {
            alert("Info doesn't exist!");
            return;
        }
        let fdate = new Date();
        let timezoneOffset = new Date().getTimezoneOffset();
        let greekoffset = getGreekOffset();
        let adjustedTime = new Date(fdate.getTime() - (greekoffset - timezoneOffset) * 60 * 1000);
        const date = adjustedTime.toLocaleString('sv-SE', {
            year: 'numeric',
            month: '2-digit',
            day: '2-digit',
            hour: '2-digit',
            minute: '2-digit',
            second: '2-digit',
            hour12: false,
        }).replace(' ', 'T');
        await update(infoRef, {state: "halftime",startedTime: date});
        alert("Match set to half-time successfully");
    } catch (error) {
        alert("Error setting half-time to match:", error);
    }
    
}
export async function afterMatchHalf(minutes) {
    try {
        const infoRef = ref(database, "info");
        const snapshot = await get(infoRef);
        if (!snapshot.exists()) {
            alert("Info doesn't exist!");
            return;
        }
        let fdate = new Date();
        fdate.setMinutes(fdate.getMinutes() - minutes);
        let timezoneOffset = new Date().getTimezoneOffset();
        let greekoffset = getGreekOffset();
        let adjustedTime = new Date(fdate.getTime() - (greekoffset - timezoneOffset) * 60 * 1000);
        const date = adjustedTime.toLocaleString('sv-SE', {
            year: 'numeric',
            month: '2-digit',
            day: '2-digit',
            hour: '2-digit',
            minute: '2-digit',
            second: '2-digit',
            hour12: false,
        }).replace(' ', 'T');
        await update(infoRef, {state: "afterhalftime",startedTime: date});
        alert("Started second half successfully");
    } catch (error) {
        alert("Error starting match after half-time:", error);
    }
    
}

export async function updateScoreMatch(match, homeGoals, awayGoals) {
    try{
        const matchRef = ref(database, "matches/" + match);
        const snapshot = await get(matchRef);
        if(!snapshot.exists()){
            alert("Match doesn't exist!");
            return;
        }
        await update(matchRef,  { Result : `${+homeGoals}-${+awayGoals}`});
        alert("Match updated successfully");
    }
    catch(error){
        alert("Error updating live match:", error);
    }
}

export async function deleteSeason(season) {
    try {
        const playersRef = ref(database, "players"); // Reference to "players" path
        const snapshot = await get(playersRef);

        if (snapshot.exists()) {
            const players = snapshot.val();

            // Loop through each player
            Object.entries(players).forEach(async ([playername, playerData]) => {
                if (playerData.stats[season]) {
                    // If the season exists in player's stats, delete it
                    await remove(ref(database, `players/${playername}/stats/${season}`));

                }
            }); 
            alert(`Season ${season} deleted successfully from all players.`);
        }
    } catch (error) {
        alert("Error deleting season:", error);
    }
}
export async function editSeason(season, newseasonname) {
    try {
        const playersRef = ref(database, "players"); // Reference to "players" path
        const snapshot = await get(playersRef); 
        let retval = false;
        if (snapshot.exists()) {
            const players = snapshot.val();
            let playernames = []
            // Loop through each player
            for (const [playername, playerData] of Object.entries(players)) {
                if (playerData.stats[newseasonname]) {
                    alert(`Season ${newseasonname} already exists for player ${playername}. Please choose a different new season name.`);
                    retval = true;
                    break;
                }
                if (playerData.stats[season]) {
                    playernames.push(playername);
                }
                }
            if (retval) {
                return;
            }
            if (playernames.length === 0) {
                alert(`No players found with stats for season ${season}.`);
                return;
            }
            for (let i = 0; i < playernames.length; i++) {
                const playername = playernames[i];
                await update(ref(database, `players/${playername}/stats/${newseasonname}`), {
                    ...players[playername].stats[season],
                });
                await remove(ref(database, `players/${playername}/stats/${season}`));
            }

            alert(`Season ${season} edited successfully for all players.`);
        }
    } catch (error) {
        alert("Error editing season:", error);
    }

    
}

export async function getPropathlimaLink() {
    try {
        const infoprop = ref(database, "info/link"); // Reference to "info/link" path
        const snapshot = await get(infoprop);
        if (snapshot.exists()) {
            return snapshot.val();
        } else {
            return null;
        }
    } catch (error) {
        alert("Error fetching Propathlima link:", error);
        return null;
    }
}

export async function editPropathlimaLink(newlink) {
    try {
        const infoprop = ref(database, "info/link"); // Reference to "info/link" path
        await set(infoprop, newlink);
        alert("Propathlima link updated successfully.");
    } catch (error) {
        alert("Error editing link:", error);
        console.error(error);
    }
}
export async function getCenterMap(){
    try {
        const stadiums = await getRegisteredStadiums();
        if(stadiums && stadiums.length > 0){
            let x = 0, y = 0, z = 0;
            Object.values(stadiums).forEach(stadium => {
                const latRad = stadium["stadium"].Latitude * Math.PI / 180;
                const lonRad = stadium["stadium"].Longitude * Math.PI / 180;
                x += Math.cos(latRad) * Math.cos(lonRad);
                y += Math.cos(latRad) * Math.sin(lonRad);
                z += Math.sin(latRad);
            });
                x /= stadiums.length,
                y /= stadiums.length,
                z /= stadiums.length
            return [
                Math.atan2(z, Math.sqrt(x * x + y * y)) * 180 / Math.PI,
                Math.atan2(y, x) * 180 / Math.PI
            ];
        }
        else{
            return [
                37.99718804023298,
                23.70584268883885
            ];
        }

    } catch (error) {
        alert("Error getting center map coordinates:", error);
    }
}

if (requireLogin()) {

    const historyBody = document.getElementById("historyBody");
    const message = document.getElementById("historyMessage");
    const clearButton = document.getElementById("clearHistoryBtn");

    // LOAD WEATHER HISTORY
    async function loadHistory() {

        try {

            message.textContent = "";

            const response = await fetch(
                `${API_URL}/weather/history`,
                {
                    headers: {
                        Authorization: `Bearer ${token}`
                    }
                }
            );

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.message || "Unable to load history");
            }

            historyBody.innerHTML = "";

            if (!Array.isArray(data) || data.length === 0) {

                historyBody.innerHTML = `
                    <tr>
                        <td colspan="7">
                            No weather history found.
                        </td>
                    </tr>
                `;

                return;
            }

            data.forEach(item => {

                const row = document.createElement("tr");

                const values = [
                    item.city || "N/A",

                    item.temperature != null
                        ? Math.round(item.temperature) + "°C"
                        : "N/A",

                    item.feelsLike != null
                        ? Math.round(item.feelsLike) + "°C"
                        : "N/A",

                    item.description || "N/A",

                    item.humidity != null
                        ? item.humidity + "%"
                        : "N/A",

                    item.windSpeed != null
                        ? item.windSpeed + " km/h"
                        : "N/A",

                    item.searchedAt
                        ? new Date(item.searchedAt).toLocaleString("en-IN")
                        : "N/A"
                ];

                values.forEach(value => {

                    const cell = document.createElement("td");

                    cell.textContent = value;

                    row.appendChild(cell);

                });

                historyBody.appendChild(row);

            });

        } catch (error) {

            message.textContent = error.message;
            message.className = "error";

        }

    }


    // CLEAR WEATHER HISTORY
    clearButton.addEventListener("click", async () => {

        const confirmDelete = confirm(
            "Are you sure you want to delete all weather history?"
        );

        if (!confirmDelete) return;

        try {

            const response = await fetch(
                `${API_URL}/weather/history`,
                {
                    method: "DELETE",

                    headers: {
                        Authorization: `Bearer ${token}`
                    }
                }
            );

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.message || "Unable to clear history");
            }

            message.textContent = data.message;
            message.className = "success";

            await loadHistory();

        } catch (error) {

            message.textContent = error.message;
            message.className = "error";

        }

    });


    // LOAD HISTORY WHEN PAGE OPENS
    loadHistory();

}


document.addEventListener("DOMContentLoaded", async function () {

    const sidebarContainer = document.getElementById("sidebar-container");

    try {

        // Load sidebar HTML
        const response = await fetch("sidebar/sidebar.html");

        if (!response.ok) {
            throw new Error("Unable to load sidebar");
        }

        sidebarContainer.innerHTML = await response.text();

        // Select elements
        const sidebar = document.getElementById("sidebar");
        const menuToggle = document.getElementById("menu-toggle");
        const closeSidebar = document.getElementById("close-sidebar");
        const overlay = document.getElementById("sidebar-overlay");

        // Open sidebar
        menuToggle.addEventListener("click", function () {

            sidebar.classList.add("show");
            overlay.classList.add("show");

            menuToggle.setAttribute("aria-expanded", "true");

        });

        // Close sidebar
        function hideSidebar() {

            sidebar.classList.remove("show");
            overlay.classList.remove("show");

            menuToggle.setAttribute("aria-expanded", "false");

        }

        closeSidebar.addEventListener("click", hideSidebar);
        overlay.addEventListener("click", hideSidebar);

        // Escape key
        document.addEventListener("keydown", function (event) {

            if (event.key === "Escape") {
                hideSidebar();
            }

        });

        // Navigation
        const navLinks = document.querySelectorAll(".nav-link");

        const filterMap = {
            "all-tasks": "all",
            "today": "today",
            "upcoming": "upcoming",
            "completed": "completed",
            "personal": "personal",
            "work": "work",
            "study": "study",
            "health": "health",
            "shopping": "shopping",
            "other": "other"
        };

        navLinks.forEach(function (link) {

            link.addEventListener("click", function (event) {

                const section = link.getAttribute("href").substring(1);

                const selectedFilter = filterMap[section];

                if (selectedFilter) {

                    event.preventDefault();

                    // Send selected filter to script.js
                    document.dispatchEvent(
                        new CustomEvent("task-filter", {
                            detail: {
                                filter: selectedFilter
                            }
                        })
                    );

                } else {
                    event.preventDefault();

                    if (section === "settings") {
                        document.dispatchEvent(
                            new CustomEvent("open-settings")
                        );
                    }
                }

                // Active navigation
                navLinks.forEach(function (item) {
                    item.classList.remove("active");
                });

                link.classList.add("active");

                // Close sidebar on mobile
                if (window.innerWidth <= 768) {
                    hideSidebar();
                }

            });

        });

    } catch (error) {

        console.error("Sidebar error:", error);

        sidebarContainer.textContent = "Unable to load sidebar.";

    }

});

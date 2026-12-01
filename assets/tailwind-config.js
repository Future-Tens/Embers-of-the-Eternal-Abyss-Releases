// 遊戲內的配色 (同 tools/pixel32/palette.json 與 themes/abyss_theme.tres)：夜空藍紫底、符文綠、金色標題
tailwind.config = {
    theme: {
        extend: {
            colors: {
                abyss: { 950: '#120f24', 900: '#1a1a33', 800: '#2d2b50', 700: '#4a4673' },
                ember: '#6fe3a5',
                gold: '#e8c46a',
                bone: '#e5d9b9',
                muted: '#a29cc4',
            },
        },
    },
};

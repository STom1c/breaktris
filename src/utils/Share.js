
export const generateShareLink = (score) => {
    const startUrl = window.location.origin + window.location.pathname;
    const url = new URL(startUrl);
    url.searchParams.set('challenge', score);
    return url.toString();
};

export const checkChallenge = () => {
    const urlParams = new URLSearchParams(window.location.search);
    const challengeScore = urlParams.get('challenge');
    return challengeScore ? parseInt(challengeScore) : null;
};

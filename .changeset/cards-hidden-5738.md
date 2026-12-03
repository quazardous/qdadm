---
"@quazardous/qdadm": minor
---

Cards hidden by default (#5738): `BlockCard.hidden` puts a card in the hidden tray, at its declared place, until the person shows it; once their saved arrangement knows the card, it decides (`required` and `fixed` ignore it). `DomainIndicator.hidden` does the same for a domain bar's indicator, also when there is no layout; its count still feeds the nav badges.

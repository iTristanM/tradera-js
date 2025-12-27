function optionalNumericTag(name, value) {
    if (value === null || value === undefined || value === 0) return "";
    return `<${name}>${value}</${name}>`;
}

function buildGetCategoriesEnvelope({
    appId,
    appKey,
}) {
    return `<?xml version="1.0" encoding="utf-8"?>
<soap:Envelope xmlns:xsi="http://www.w3.org/2001/XMLSchema-instance" xmlns:xsd="http://www.w3.org/2001/XMLSchema" xmlns:soap="http://schemas.xmlsoap.org/soap/envelope/">
    <soap:Header>
        <AuthenticationHeader xmlns="http://api.tradera.com">
            <AppId>${appId}</AppId>
            <AppKey>${appKey}</AppKey>
        </AuthenticationHeader>
        <ConfigurationHeader xmlns="http://api.tradera.com">
            <Sandbox>0</Sandbox>
            <MaxResultAge>0</MaxResultAge>
        </ConfigurationHeader>
    </soap:Header>
    <soap:Body>
        <GetCategories xmlns="http://api.tradera.com" />
    </soap:Body>
</soap:Envelope>`
}

function buildSearchEnvelope({
    appId,
    appKey,
    query,
    categoryId,
    pageNumber = 1,
    OrderBy = "Relevance"

}) {
    return `<?xml version="1.0" encoding="utf-8"?>
<soap:Envelope xmlns:xsi="http://www.w3.org/2001/XMLSchema-instance"
    xmlns:xsd="http://www.w3.org/2001/XMLSchema"
    xmlns:soap="http://schemas.xmlsoap.org/soap/envelope/">
    <soap:Header>
        <AuthenticationHeader xmlns="http://api.tradera.com">
            <AppId>${appId}</AppId>
            <AppKey>${appKey}</AppKey>
        </AuthenticationHeader>
        <ConfigurationHeader xmlns="http://api.tradera.com">
            <Sandbox>0</Sandbox>'
        </ConfigurationHeader>
    </soap:Header>
    <soap:Body>
        <Search xmlns="http://api.tradera.com">
            <query>${query}</query>
            <categoryId>${categoryId}</categoryId>
            <pageNumber>${pageNumber}</pageNumber>
            <orderBy>${OrderBy}</orderBy>
        </Search>
    </soap:Body>
</soap:Envelope>`
}

function buildSearchAdvancedEnvelope({
    appId,
    appKey,
    searchWords,
    categoryId = 0,
    searchInDescription = false,
    mode = "And",
    priceMinimum = null,
    priceMaximum = null,
    bidsMinimum = null,
    bidsMaximum = null,
    countyId = null,
    alias = null,
    orderBy = "Relevance",
    itemStatus = "Active",
    itemType = "All",
    onlyAuctionsWithBuyNow = false,
    onlyItemsWithThumbnail = false,
    itemsPerPage = 10, pageNumber = 1,
    itemCondition = "All",
    sellerType = "All",

}) {
    return `<?xml version="1.0" encoding="utf-8"?>
<soap:Envelope xmlns:xsi="http://www.w3.org/2001/XMLSchema-instance"
    xmlns:xsd="http://www.w3.org/2001/XMLSchema"
    xmlns:soap="http://schemas.xmlsoap.org/soap/envelope/">
    <soap:Header>
        <AuthenticationHeader xmlns="http://api.tradera.com">
            <AppId>${appId}</AppId>
            <AppKey>${appKey}</AppKey>
        </AuthenticationHeader>
        <ConfigurationHeader xmlns="http://api.tradera.com">
            <Sandbox>0</Sandbox>
        </ConfigurationHeader>
    </soap:Header>
    <soap:Body>
        <SearchAdvanced xmlns="http://api.tradera.com">
            <request>
                <SearchWords>${searchWords}</SearchWords>
                <CategoryId>${categoryId}</CategoryId> 
                <SearchInDescription>${searchInDescription}</SearchInDescription>
                <Mode>${mode}</Mode>
                ${optionalNumericTag("PriceMinimum", priceMinimum)}
                ${optionalNumericTag("PriceMaximum", priceMaximum)}
                ${optionalNumericTag("BidsMinimum", bidsMinimum)}
                ${optionalNumericTag("BidsMaximum", bidsMaximum)} 
                ${countyId !== null ? `<CountyId>${countyId}</CountyId>` : ""}
                ${alias !== null ? `<Alias>${alias}</Alias>` : ""}
                <OrderBy>${orderBy}</OrderBy> 
                <ItemStatus>${itemStatus}</ItemStatus>
                <ItemType>${itemType}</ItemType>
                <OnlyAuctionsWithBuyNow>${onlyAuctionsWithBuyNow}</OnlyAuctionsWithBuyNow>
                <OnlyItemsWithThumbnail>${onlyItemsWithThumbnail}</OnlyItemsWithThumbnail>
                <ItemsPerPage>${itemsPerPage}</ItemsPerPage> 
                <PageNumber>${pageNumber}</PageNumber> 
                <ItemCondition>${itemCondition}</ItemCondition> 
                <SellerType>${sellerType}</SellerType>
            </request>
        </SearchAdvanced>
    </soap:Body>
</soap:Envelope>`
};

async function GetCategories(params) {
    const xml = buildGetCategoriesEnvelope(params);

    const response = await fetch("https://api.tradera.com/v3/publicservice.asmx",
        {
            method: "POST",
            headers: {
                "Content-Type": "text/xml; charset=utf-8",
                "SOAPAction": "http://api.tradera.com/GetCategories"
            }, body: xml,
        });

    if (!response.ok) {
        console.log(response.body)
        throw new Error(response.status)
    }

    return response.text();
}

async function Search(params) {
    const xml = buildSearchEnvelope(params);

    const response = await fetch("https://api.tradera.com/v3/searchservice.asmx",
        {
            method: "POST",
            headers: {
                "Content-Type": "text/xml; charset=utf-8",
                "SOAPAction": "http://api.tradera.com/Search"
            }, body: xml,
        });

    if (!response.ok) {
        throw new Error(response.status)
    }

    return response.text();
}

async function SearchAdvanced(params) {
    const xml = buildSearchAdvancedEnvelope(params);

    const response = await fetch("https://api.tradera.com/v3/searchservice.asmx",
        {
            method: "POST",
            headers: {
                "Content-Type": "text/xml; charset=utf-8",
                "SOAPAction": "http://api.tradera.com/SearchAdvanced",
            }, body: xml,
        });

    if (!response.ok) {
        throw new Error(response.status);
    }

    return response.text();
}

module.exports = {
    GetCategories,
    Search,
    SearchAdvanced,
}
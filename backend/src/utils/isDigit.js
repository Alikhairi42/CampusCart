const isDigit = (value) =>
{
    if (typeof value !== "string"||value.length === 0)
    {
        return false;
    }
    for (const char of value)
    {
        if (char < "0" || char  > "9")
            return false;
    }
    return true;
}

module.exports = isDigit;
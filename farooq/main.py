arr=[1,2,3,4,5,7,8,9]
low=0
high=len(arr)-1
mid=(low+high)//2
guess=int(input("Guess a number between 1 and 9: "))
flag=False
while  low <= high:
    if guess==arr[mid]:
        flag=True
        break
    elif guess<arr[mid]:
        high=mid-1
    else:
        low=mid+1
    mid=(low+high)//2
if flag:
    print("You guessed it right!")
else:
    print("Sorry, the number was not found.")




def printAruguments(*ages ,**role):
    print(ages)
    print(role)


role={
    "role1":"student",
    "role2":"teacher"}
printAruguments([1,2,3,4,5],role1="student",
    role2="teacher")


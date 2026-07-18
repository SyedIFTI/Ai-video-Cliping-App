from redis import Redis
import json
redis_client  = Redis(
    host='localhost',
    port=6379,
    db=1,
    decode_responses = True
)

def update_task_status_in_redis(user_id:str,task_data:dict):
    redis_key =  f'user_id:{user_id}'
    print("Setting redis Key: ",redis_key)
    data  =  redis_client.get(redis_key)
    print("Printing Data is redis After Finding Key",data)
    jobs = json.loads(data) if data else []

    found = False
    for job in jobs:
        if job["task_id"]==task_data['task_id']:
            print("Updating task in Redis")
            # print(task_data['progress'])
            job.update(task_data)
            found= True
            break
    if found is not True:
        print("Adding another task in redis")
        # print(task_data['progress'])
        jobs.insert(0,task_data)
    jobs=jobs[:3]

    redis_client.set(redis_key,json.dumps(jobs),ex=86400)